# Extensions 清单

`~/.pi/agent/extensions/` 下的本地 TypeScript 扩展快照(2026-12-18)。subagent/ 目录受 agent-config-guard 保护,不在备份内。

| 扩展 | 用途 |
|---|---|
| [agent-config-guard.ts](extensions/agent-config-guard.ts) | 拦截对 `~/.pi/agent/agents`、`extensions/subagent` 等受保护配置路径的 write/edit/bash 访问 |
| [agent-duration.ts](extensions/agent-duration.ts) | 显示会话/任务耗时 |
| [codex-fast.ts](extensions/codex-fast.ts) | codex-fast 快速模型切换 |
| [codex-quota.ts](extensions/codex-quota.ts) | Codex 配额查询(读 ChatGPT backend-api,走本机代理) |
| [orca-agent-status.ts](extensions/orca-agent-status.ts) | Orca agent 状态面板 |
| [orca-prefill.ts](extensions/orca-prefill.ts) | 输入框预填 |
| [orca-titlebar-spinner.ts](extensions/orca-titlebar-spinner.ts) | 标题栏 spinner 动画 |
| [questionnaire.ts](extensions/questionnaire.ts) | 交互式问答工具(单问题选项/多问题标签页) |

## 以 npm package 安装(未复制,见 settings.json packages)

| 包 | 说明 |
|---|---|
| `pi-mcp-adapter@2.31.0` | MCP 适配器(ticktick、notion、hindsight 等 server) |
| `billion-context` | 上下文压缩管理 |
| `pi-web-access` | 网页访问 |
| `@juicesharp/rpiv-todo` | todo 任务列表 |
| `pi-goal-x` | 目标/goal 管理 |
| `pi-powerline-footer` | powerline 状态栏 |
