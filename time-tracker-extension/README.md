# Task Metrics Extension

Beautiful task metrics for pi agents. Tracks duration and tool usage with color-coded visuals and interactive details.

## Features

- **Smart Duration Display**: Color-coded by speed (green <5s, yellow <2m, red >2m)
- **Tool Usage Analytics**: Shows most-used tools with icons and counts
- **Compact View**: Clean single-line summary with top 3 tools
- **Expanded View**: Press `Ctrl+O` to see detailed breakdown with percentages and usage bars
- **Visual Hierarchy**: Icons, colors, and formatting for easy scanning

## Install

Project-local:

```bash
mkdir -p .pi/extensions
cp /path/to/pi-extensions/time-tracker-extension/index.ts .pi/extensions/task-metrics.ts
```

Global:

```bash
mkdir -p ~/.pi/agent/extensions
cp /path/to/pi-extensions/time-tracker-extension/index.ts ~/.pi/agent/extensions/task-metrics.ts
```

## Usage

Run with explicit path:

```bash
pi -e /path/to/pi-extensions/time-tracker-extension/index.ts
```

Or add to settings:

```json
{
  "extensions": ["/path/to/pi-extensions/time-tracker-extension/index.ts"]
}
```

## Output

### Compact View (Default)

```
● Task Complete ⏱ 12.3s • 8 tools
  📖 read ×3 • ✏️  edit ×2 • ⚡ bash ×2 • +1 more
```

### Expanded View (Ctrl+O)

```
● Task Metrics ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Duration: 12.3s

  Tool Usage: (8 total calls)
  📖 read     ▓▓▓▓▓▓▓░░░░░░░░░░░░░   3 (38%)
  ✏️  edit     ▓▓▓▓▓░░░░░░░░░░░░░░   2 (25%)
  ⚡ bash     ▓▓▓▓▓░░░░░░░░░░░░░░   2 (25%)
  ✍️  write    ▓▓░░░░░░░░░░░░░░░░   1 (12%)
  ────────────────────────────────────────────────────────────
```

## Customization

Duration colors:
- 🟢 Green: <5 seconds (fast)
- 🟡 Yellow: 5-30 seconds (normal)
- 🟠 Orange: 30s-2m (slow)
- 🔴 Red: >2 minutes (very slow)

Tool icons can be customized by editing the `getToolIcon()` function.
