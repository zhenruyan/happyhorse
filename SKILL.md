---
name: happyhorse
description: Gitee AI 视频生成工具。用于调用 Gitee AI API 生成视频，支持自定义提示词、分辨率、时长、比例等参数。当用户需要生成视频、调用视频生成 API、或使用 HappyHorse 模型时触发。
---

# happyhorse

## 快速开始

```bash
export GITEE_API_TOKEN="your_token_here"
```

```javascript
const { generate } = require('./cli.js');

const result = await generate({
  prompt: "A beautiful sunset",
  resolution: "720P",
  duration: 5
});
```

## 参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `prompt` | "视频提示词" | 视频描述 |
| `model` | "HappyHorse-1.0" | 模型名称 |
| `resolution` | "720P" | 720P / 1080P |
| `duration` | 5 | 时长（秒） |
| `ratio` | "16:9" | 画面比例 |
| `seed` | 0 | 随机种子 |

## 故障排除

- **Token 错误**: `export GITEE_API_TOKEN="your_token_here"`
- **任务超时**: 默认 30 分钟，检查网络连接
