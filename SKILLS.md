# Skills 清单

pi agent 会话中实际加载的 skill 备份快照(2026-12-18)。安装位置分两处:`~/.pi/agent/skills/`(pi 原生)与 `~/.agents/skills/`(跨 agent 共享)。ckyt* 工作技能(内网相关)不在本仓库。

## 系统与服务器运维

| Skill | 用途 |
|---|---|
| ~~ckyt-data-service / ckyt-h200 / ckyt-vm / dev-data / dev-data-db~~ | 内网服务器技能,**不上传** |

## 图表与可视化

| Skill | 用途 | 来源 |
|---|---|---|
| [archify](skills/archify/) | 架构/工作流/时序图,输出独立 HTML+SVG,支持 PNG/WebM 导出 | tt-a1i,MIT,based on Cocoon-AI |
| [live-panel](skills/live-panel/) | 终端监控面板风格的动态架构图 | 本地 |
| [deskbox-widget](skills/deskbox-widget/) | Windows DeskBox 原生 WinUI3 自定义小组件开发 | 本地 |

## 前端与设计

| Skill | 用途 |
|---|---|
| [astryx](skills/astryx/) | Astryx 设计系统/UI 库 CLI 使用 |
| [color-contrast](skills/color-contrast/) | 颜色对比度检查(4.5:1 / 3:1) |
| [frontend-design-review](skills/frontend-design-review/) | 前端设计质量三支柱评审 |
| [gsap-core](skills/gsap-core/) / [gsap-timeline](skills/gsap-timeline/) / [gsap-performance](skills/gsap-performance/) / [gsap-framer-scroll-animation](skills/gsap-framer-scroll-animation/) | GSAP 动画全套 |
| [slidev](skills/slidev/) | Slidev 网页幻灯片 |

## 文档与研究

| Skill | 用途 | 来源 |
|---|---|---|
| [officecli](skills/officecli/) | officecli 读写 Office 文档 | |
| [web-research](skills/web-research/) | 多源搜索+引用研究报告 | langchain-ai/deepagents,MIT |
| [humanizer](skills/humanizer/) | 去 AI 味文本改写 | MIT |

## 测试与自动化

| Skill | 用途 |
|---|---|
| [browser-qa](skills/browser-qa/) | 浏览器自动化视觉测试 |
| [orchestration](skills/orchestration/) | Orca worker 分发/监督 |
| [orca-cli](skills/orca-cli/) / [orca-computer-use](skills/orca-computer-use/) | Orca worktree/终端/浏览器控制,GUI 自动化 |
| [reverse-engineer-anything](skills/reverse-engineer-anything/) | REA 逆向工程 |
| [grilling](skills/grilling/) / [grill-me](skills/grill-me/) | 计划/决策压力测试 |

## 以 git package 安装(未复制进本仓库,见 settings.json packages)

| 包 | 说明 |
|---|---|
| `git:github.com/obra/superpowers@v7.0.2` | 流程技能集(brainstorming、TDD、systematic-debugging 等 15 个) |
| `git:github.com/DietrichGebert/ponytail` | ponytail 精简开发模式(7 个 skill) |
| `git:github.com/cathrynlavery/diagram-design` | diagram-design 图表技能 |
| `https://github.com/ayghri/i-have-adhd` | — |
| `git:github.com/suenyiyang/pi-codex-tool-folding` | 工具输出折叠 |
| 本地 `agent-peek`(/home/asyncx/work_repo/...) | 会话进度只读快照,已有独立仓库 A5yncX/agent-peek |
