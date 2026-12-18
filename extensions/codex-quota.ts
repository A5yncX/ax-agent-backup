import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
// pi 的打包目录内自带 undici,扩展目录自身解析不到,故用绝对路径引用
// 注意:必须用同一份 undici 的 fetch(全局 fetch 是 Node 内置 undici,混用 dispatcher 会报 invalid onRequestStart method)
import { fetch as undiciFetch, ProxyAgent } from "../../../.local/lib/node_modules/@earendil-works/pi-coding-agent/node_modules/undici";

const PROVIDER_ID = "openai-codex";
const DEFAULT_CODEX_BASE_URL = "https://chatgpt.com/backend-api";
const JWT_CLAIM_PATH = "https://api.openai.com/auth";
// DNS 被污染,直连 chatgpt.com 超时;本机 CordCCore.exe 常驻代理
const DEFAULT_PROXY = "http://127.0.0.1:7890";

type QuotaWindow = {
  usedPercent?: number;
  windowDurationMins?: number;
};

function extractAccountId(token: string): string {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Invalid token");
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    const accountId = payload?.[JWT_CLAIM_PATH]?.chatgpt_account_id;
    if (typeof accountId !== "string" || !accountId) {
      throw new Error("Account ID missing");
    }
    return accountId;
  } catch {
    throw new Error("Could not read the ChatGPT account ID");
  }
}

function resolveQuotaUrl(baseUrl: string): string {
  const normalized = baseUrl.replace(/\/+$/, "");
  if (normalized.endsWith("/wham/usage")) return normalized;
  return `${normalized}/wham/usage`;
}

async function readQuota(ctx: any): Promise<any> {
  // Use Pi's OAuth credential rather than the separate Codex CLI credential.
  // Pi refreshes this token automatically when it expires.
  const resolved = await ctx.modelRegistry.getProviderAuth(PROVIDER_ID);
  const token = resolved?.auth?.apiKey;
  if (!token) throw new Error("Pi is not logged in to OpenAI Codex");

  const accountId = extractAccountId(token);
  const provider = ctx.modelRegistry.getProvider(PROVIDER_ID);
  const baseUrl = resolved.auth.baseUrl || provider?.baseUrl || DEFAULT_CODEX_BASE_URL;
  const headers = new Headers();

  for (const [name, value] of Object.entries(resolved.auth.headers || {})) {
    if (typeof value === "string") headers.set(name, value);
  }

  headers.set("Authorization", `Bearer ${token}`);
  headers.set("chatgpt-account-id", accountId);
  headers.set("accept", "application/json");
  headers.set("originator", "pi");

  const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || DEFAULT_PROXY;
  let dispatcher: any;
  try {
    dispatcher = new ProxyAgent(proxyUrl);
  } catch {
    // 代理 URL 非法时退回直连
  }

  const response = await undiciFetch(resolveQuotaUrl(baseUrl), {
    headers,
    signal: AbortSignal.timeout(12_000),
    // DNS 被污染,直连超时,必须走本机代理
    ...(dispatcher ? { dispatcher } : {}),
  });

  if (!response.ok) {
    throw new Error(`Codex quota request failed (${response.status})`);
  }

  return response.json();
}

function normalizeWindow(window: any): QuotaWindow | undefined {
  if (!window || typeof window !== "object") return undefined;

  const usedPercent = Number(window.usedPercent ?? window.used_percent);
  const duration = Number(
    window.windowDurationMins ??
      window.window_minutes ??
      (window.limit_window_seconds == null
        ? undefined
        : Number(window.limit_window_seconds) / 60),
  );

  return {
    usedPercent: Number.isFinite(usedPercent) ? usedPercent : undefined,
    windowDurationMins: Number.isFinite(duration) ? duration : undefined,
  };
}

function getWeeklyWindow(data: any): QuotaWindow | undefined {
  const direct = data?.rate_limit;
  const appServer = data?.rateLimitsByLimitId?.codex;
  const windows = [
    direct?.primary_window,
    direct?.secondary_window,
    appServer?.primary,
    appServer?.secondary,
  ]
    .map(normalizeWindow)
    .filter(Boolean) as QuotaWindow[];

  return windows.find((window) => Number(window.windowDurationMins) >= 10_000);
}

export default function (pi: ExtensionAPI) {
  let timer: ReturnType<typeof setInterval> | undefined;
  let refreshing = false;

  const refresh = async (ctx: any, notify = false) => {
    if (refreshing) return;
    refreshing = true;

    try {
      const data = await readQuota(ctx);
      const weekly = getWeeklyWindow(data);
      const used = Number(weekly?.usedPercent);

      if (!weekly || !Number.isFinite(used)) {
        throw new Error("The 7-day quota window was not returned");
      }

      const remaining = Math.max(0, Math.min(100, Math.round(100 - used)));
      const color = remaining <= 10 ? "error" : remaining <= 30 ? "warning" : "success";
      ctx.ui.setStatus(
        "codex-quota",
        ctx.ui.theme.fg(color, `Codex 7d: ${remaining}% left`),
      );
      if (notify) ctx.ui.notify("Codex quota refreshed", "info");
    } catch (error) {
      ctx.ui.setStatus("codex-quota", "Codex 7d: unavailable");
      if (notify) {
        const message = error instanceof Error ? error.message : String(error);
        ctx.ui.notify(`Codex quota refresh failed: ${message}`, "error");
      }
    } finally {
      refreshing = false;
    }
  };

  pi.registerCommand("codex-quota", {
    description: "Refresh the Codex 7-day quota",
    handler: async (_args, ctx) => {
      await refresh(ctx, true);
    },
  });

  pi.on("session_start", async (_event, ctx) => {
    await refresh(ctx);
    timer = setInterval(() => void refresh(ctx), 3 * 60 * 1000);
  });

  pi.on("turn_end", async (_event, ctx) => {
    await refresh(ctx);
  });

  pi.on("session_shutdown", async () => {
    if (timer) {
      clearInterval(timer);
      timer = undefined;
    }
  });
}
