import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { Text } from "@mariozechner/pi-tui";

type ToolCounts = Record<string, number>;

type TaskMetricsDetails = {
	durationMs: number;
	toolCounts: ToolCounts;
	totalTools: number;
};

const formatDuration = (durationMs: number) => {
	const seconds = durationMs / 1000;
	if (seconds < 60) {
		return `${seconds.toFixed(1)}s`;
	}

	const minutes = Math.floor(seconds / 60);
	const remainingSeconds = seconds % 60;
	return `${minutes}m ${remainingSeconds.toFixed(0)}s`;
};

const getDurationColor = (durationMs: number) => {
	const seconds = durationMs / 1000;
	if (seconds < 5) return "success";
	if (seconds < 30) return "accent";
	if (seconds < 120) return "warning";
	return "error";
};

const getToolIcon = (toolName: string) => {
	const icons: Record<string, string> = {
		read: "📖",
		write: "✍️ ",
		edit: "✏️ ",
		bash: "⚡",
		grep: "🔍",
		find: "🔎",
		ls: "📂",
	};
	return icons[toolName] || "🔧";
};

const formatToolCounts = (toolCounts: ToolCounts, theme: any, compact = true) => {
	const entries = Object.entries(toolCounts).sort(([, a], [, b]) => b - a);
	
	if (entries.length === 0) {
		return theme.fg("dim", "no tools used");
	}

	if (compact) {
		const total = entries.reduce((sum, [, count]) => sum + count, 0);
		const topTools = entries.slice(0, 3);
		const parts = topTools.map(([tool, count]) => {
			const icon = getToolIcon(tool);
			return `${icon} ${theme.bold(tool)} ${theme.fg("dim", `×${count}`)}`;
		});
		
		if (entries.length > 3) {
			const remaining = entries.length - 3;
			parts.push(theme.fg("dim", `+${remaining} more`));
		}
		
		return parts.join(theme.fg("dim", " • "));
	}

	// Expanded view
	const total = entries.reduce((sum, [, count]) => sum + count, 0);
	const lines: string[] = [];
	
	for (const [tool, count] of entries) {
		const icon = getToolIcon(tool);
		const percentage = ((count / total) * 100).toFixed(0);
		const bar = "▓".repeat(Math.ceil((count / total) * 20));
		const barDim = "░".repeat(20 - Math.ceil((count / total) * 20));
		
		lines.push(
			`  ${icon} ${theme.bold(tool.padEnd(8))} ${theme.fg("accent", bar)}${theme.fg("dim", barDim)} ${theme.fg("muted", count.toString().padStart(3))} ${theme.fg("dim", `(${percentage}%)`)}`,
		);
	}
	
	return lines.join("\n");
};

export default function taskMetricsExtension(pi: ExtensionAPI) {
	let taskStartTime: number | null = null;
	let toolCounts: ToolCounts = {};

	pi.registerMessageRenderer("task-metrics", (message, options, theme) => {
		const details = message.details as TaskMetricsDetails | undefined;
		
		if (!details) {
			return new Text(theme.fg("dim", "⚠️  Task metrics unavailable"), 0, 0);
		}

		const { durationMs, toolCounts, totalTools } = details;
		const durationStr = formatDuration(durationMs);
		const durationColor = getDurationColor(durationMs);

		if (!options.expanded) {
			// Compact view
			const toolsStr = formatToolCounts(toolCounts, theme, true);
			const header = `${theme.fg("accent", "●")} ${theme.bold("Task Complete")} ${theme.fg(durationColor, `⏱  ${durationStr}`)} ${theme.fg("dim", `• ${totalTools} tool${totalTools === 1 ? "" : "s"}`)}`;
			
			return new Text(`${header}\n  ${toolsStr}`, 0, 0);
		}

		// Expanded view (Ctrl+O)
		const header = `${theme.fg("accent", "●")} ${theme.bold("Task Metrics")} ${theme.fg("dim", "━".repeat(60))}`;
		const duration = `  ${theme.fg("dim", "Duration:")} ${theme.fg(durationColor, theme.bold(durationStr))}`;
		const toolsHeader = `  ${theme.fg("dim", "Tool Usage:")} ${theme.fg("muted", `(${totalTools} total calls)`)}`;
		const toolsDetail = formatToolCounts(toolCounts, theme, false);
		const footer = theme.fg("dim", "  " + "─".repeat(60));

		return new Text(
			`${header}\n${duration}\n\n${toolsHeader}\n${toolsDetail}\n${footer}`,
			0,
			0,
		);
	});

	pi.on("agent_start", async () => {
		taskStartTime = Date.now();
		toolCounts = {};
	});

	pi.on("tool_call", async (event) => {
		toolCounts[event.toolName] = (toolCounts[event.toolName] ?? 0) + 1;
	});

	pi.on("agent_end", async () => {
		if (taskStartTime === null) {
			return;
		}

		const durationMs = Date.now() - taskStartTime;
		const totalTools = Object.values(toolCounts).reduce((sum, count) => sum + count, 0);
		const durationStr = formatDuration(durationMs);

		pi.sendMessage({
			customType: "task-metrics",
			content: `Task completed in ${durationStr} with ${totalTools} tool call${totalTools === 1 ? "" : "s"}`,
			display: true,
			details: {
				durationMs,
				toolCounts: { ...toolCounts },
				totalTools,
			},
		});

		taskStartTime = null;
		toolCounts = {};
	});
}
