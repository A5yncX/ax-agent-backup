/** Show how long the current agent run takes above Pi's editor. */

import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const WIDGET_KEY = "agent-duration";
const TICK_MS = 1_000;

export function formatAgentDuration(milliseconds: number): string {
	const totalSeconds = Math.max(0, milliseconds) / 1_000;
	if (totalSeconds < 60) return `${totalSeconds.toFixed(1)}s`;

	const wholeSeconds = Math.floor(totalSeconds);
	const hours = Math.floor(wholeSeconds / 3_600);
	const minutes = Math.floor((wholeSeconds % 3_600) / 60);
	const seconds = wholeSeconds % 60;
	if (hours > 0) return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
	return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

export default function (pi: ExtensionAPI) {
	let startedAt: number | undefined;
	let timer: ReturnType<typeof setInterval> | undefined;

	const stop = () => {
		if (!timer) return;
		clearInterval(timer);
		timer = undefined;
	};

	const update = (ctx: ExtensionContext) => {
		if (startedAt === undefined) return;
		// Keep the clock above the editor so it cannot swap order with the below-editor delegate fleet.
		ctx.ui.setWidget(
			WIDGET_KEY,
			[`⏱ Agent: ${formatAgentDuration(performance.now() - startedAt)}`],
			{ placement: "aboveEditor" },
		);
	};

	pi.on("agent_start", (_event, ctx) => {
		if (ctx.mode !== "tui") return;
		if (startedAt === undefined) startedAt = performance.now();
		stop();
		update(ctx);
		timer = setInterval(() => update(ctx), TICK_MS);
	});

	pi.on("agent_settled", (_event, ctx) => {
		if (startedAt === undefined) return;
		stop();
		update(ctx);
		startedAt = undefined;
	});

	pi.on("session_shutdown", () => {
		stop();
		startedAt = undefined;
	});
}
