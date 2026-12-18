import { homedir } from "node:os";
import { join, resolve } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const protectedRoots = [
	join(homedir(), ".pi", "agent", "agents"),
	join(homedir(), ".pi", "agent", "extensions", "subagent"),
];
const protectedMarkers = [
	".pi/agent/agents",
	".pi/agents",
	".pi/agent/extensions/subagent",
];

function normalize(value: string): string {
	return value.replaceAll("\\", "/").replace(/\/+$/, "").toLowerCase();
}

function expandPath(value: string, cwd: string): string {
	let path = value.trim();
	if (path === "~" || path.startsWith("~/") || path.startsWith("~\\")) {
		path = join(homedir(), path.slice(2));
	}
	if (/^\/[a-zA-Z]\//.test(path)) path = `${path[1]}:${path.slice(2)}`;
	return normalize(resolve(cwd, path));
}

function isProtectedPath(value: unknown, cwd: string): boolean {
	if (typeof value !== "string" || !value.trim()) return false;
	const target = expandPath(value, cwd);
	return (
		protectedRoots.some((root) => {
			const base = normalize(root);
			return target === base || target.startsWith(`${base}/`);
		}) ||
		target.includes("/.pi/agents/") ||
		target.endsWith("/.pi/agents") ||
		target.includes("/.pi/agent/extensions/subagent/") ||
		target.endsWith("/.pi/agent/extensions/subagent")
	);
}

function commandTouchesProtectedConfig(command: unknown): boolean {
	if (typeof command !== "string") return false;
	const normalized = normalize(command);
	return protectedMarkers.some((marker) => normalized.includes(marker));
}

export default function (pi: ExtensionAPI) {
	pi.on("tool_call", async (event, ctx) => {
		if (event.toolName === "write" || event.toolName === "edit") {
			const path = event.input.path ?? event.input.file_path;
			if (isProtectedPath(path, ctx.cwd)) {
				return { block: true, reason: "Agent configuration paths are protected" };
			}
		}

		if (event.toolName === "bash" || event.toolName === "powershell") {
			if (commandTouchesProtectedConfig(event.input.command)) {
				return { block: true, reason: "Agent configuration paths are protected" };
			}
		}
	});
}
