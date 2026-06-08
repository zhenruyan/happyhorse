# happyhorse

Gitee AI 视频生成 CLI 工具。

## 安装

无需外部依赖，使用 Node.js 内置模块。

## 使用

```bash
export GITEE_API_TOKEN="your_token_here"

# 默认生成
node cli.js

# 自定义提示词
node cli.js "A beautiful sunset over the ocean"

# 全部参数
node cli.js \
  --prompt "A cat playing piano" \
  --model "HappyHorse-1.0" \
  --resolution "1080P" \
  --duration 10 \
  --ratio "16:9" \
  --seed 42
```

## 参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `--prompt` | "视频提示词" | 视频描述 |
| `--model` | "HappyHorse-1.0" | 模型名称 |
| `--resolution` | "720P" | 分辨率 |
| `--duration` | 5 | 时长（秒） |
| `--ratio` | "16:9" | 画面比例 |
| `--seed` | 0 | 随机种子 |

## 环境变量

- `GITEE_API_TOKEN`（必填）：Gitee AI API token

## Skill 集成

详见 [SKILL.md](SKILL.md)
