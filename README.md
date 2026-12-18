# ax-agent-backup

个人 [pi coding agent](https://github.com/earendil-works/pi-coding-agent) 配置备份:本地 skills 与 extensions 的快照。

- `skills/` — 见 [SKILLS.md](SKILLS.md)
- `extensions/` — 见 [EXTENSIONS.md](EXTENSIONS.md)

不含任何 `ckyt*` 前缀的工作技能(内网环境,不上传)。不含 `auth.json`、`mcp.json`、凭据等敏感文件。

## 恢复方法

```bash
# skills → ~/.pi/agent/skills/ 与 ~/.agents/skills/
cp -r skills/* ~/.pi/agent/skills/

# extensions → ~/.pi/agent/extensions/
cp extensions/*.ts ~/.pi/agent/extensions/
```

完整清单、来源与用途见两个 MD 文件。
