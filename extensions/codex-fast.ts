import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const STATUS_KEY = "codex-fast";
const CONFIG_PATH = join(homedir(), ".pi", "agent", "codex-fast.json");

function loadEnabled(): boolean {
  try {
    const config = JSON.parse(readFileSync(CONFIG_PATH, "utf8"));
    return config.enabled !== false;
  } catch {
    // Preserve the extension's original behavior until the user turns it off.
    return true;
  }
}

function saveEnabled(enabled: boolean): void {
  writeFileSync(CONFIG_PATH, `${JSON.stringify({ enabled }, null, 2)}\n`, "utf8");
}

export default function (pi: ExtensionAPI) {
  let enabled = loadEnabled();

  function updateStatus(ctx: any) {
    if (ctx.model?.provider !== "openai-codex") {
      ctx.ui.setStatus(STATUS_KEY, undefined);
      return;
    }

    const color = enabled ? "accent" : "dim";
    ctx.ui.setStatus(
      STATUS_KEY,
      ctx.ui.theme.fg(color, `Codex Fast: ${enabled ? "on" : "off"}`),
    );
  }

  // Codex calls this service tier “Fast” (1.5x speed, increased usage).
  pi.on("before_provider_request", (event, ctx) => {
    if (!enabled || ctx.model?.provider !== "openai-codex") return;
    if (!event.payload || typeof event.payload !== "object" || Array.isArray(event.payload)) {
      return;
    }

    return {
      ...event.payload,
      service_tier: "priority",
    };
  });

  pi.registerCommand("codex-fast", {
    description: "Toggle Codex Fast mode, or use: on | off | status",
    handler: async (args, ctx) => {
      const action = args.trim().toLowerCase();

      if (action === "status") {
        ctx.ui.notify(`Codex Fast is ${enabled ? "on" : "off"}.`, "info");
        return;
      }

      if (action === "on") {
        enabled = true;
      } else if (action === "off") {
        enabled = false;
      } else if (action === "" || action === "toggle") {
        enabled = !enabled;
      } else {
        ctx.ui.notify("Usage: /codex-fast [on|off|toggle|status]", "warning");
        return;
      }

      try {
        saveEnabled(enabled);
      } catch (error) {
        ctx.ui.notify(`Failed to save Codex Fast setting: ${String(error)}`, "error");
      }

      updateStatus(ctx);
      ctx.ui.notify(`Codex Fast turned ${enabled ? "on" : "off"}.`, "info");
    },
  });

  pi.on("session_start", (_event, ctx) => {
    updateStatus(ctx);
  });

  pi.on("model_select", (_event, ctx) => {
    updateStatus(ctx);
  });
}
