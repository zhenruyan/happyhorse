#!/usr/bin/env node
"use strict";

const fs = require("fs");

const API_URL = "https://ai.gitee.com/v1/async/videos/generations";
const API_TOKEN = process.env.GITEE_API_TOKEN;

if (!API_TOKEN) {
  throw new Error("The environment variable GITEE_API_TOKEN is not set correctly");
}

const headers = {
  "Content-Type": "application/json",
  "Authorization": `Bearer ${API_TOKEN}`
};

async function query(data) {
  const response = await fetch(API_URL, {
    headers,
    method: "POST",
    body: JSON.stringify(data)
  });
  return response.json();
}

async function pollTask(taskId) {
  const statusUrl = `https://ai.gitee.com/v1/task/${taskId}`;
  const retryInterval = 10 * 1000;
  const maxAttempts = (30 * 60) / 10;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    process.stdout.write(`Checking task status [${attempt}]...`);
    const response = await fetch(statusUrl, { headers });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }
    const result = await response.json();
    if (result.error) {
      throw new Error(`${result.error}: ${result.message || "Unknown error"}`);
    }
    const status = result.status || "unknown";
    console.log(status);

    if (status === "success") {
      if (result.output?.file_url) {
        const duration =
          ((result.completed_at || 0) - (result.started_at || 0)) / 1000;
        console.log(`🔗 Download link: ${result.output.file_url}`);
        console.log(`⏱️ Task duration: ${duration.toFixed(2)}`);
      } else if (result.output?.text_result) {
        console.log(`📝 Text result: ${result.output.text_result}`);
      } else {
        console.log("⚠️ No output URL found");
      }
    } else if (["failed", "cancelled"].includes(status)) {
      console.log(`❌ Task ${status}`);
    } else {
      await new Promise((resolve) => setTimeout(resolve, retryInterval));
      continue;
    }

    const taskFile = `task_${taskId}.json`;
    fs.writeFileSync(taskFile, JSON.stringify(result, null, 4));
    console.log(`Task saved to ${taskFile}`);
    return result;
  }

  console.log(`⏰ Maximum attempts reached (${maxAttempts})`);
  return { status: "timeout", message: "Maximum wait time exceeded" };
}

async function generate(options = {}) {
  const {
    prompt = "视频提示词",
    model = "HappyHorse-1.0",
    resolution = "720P",
    duration = 5,
    ratio = "16:9",
    seed = 0
  } = options;

  console.log("Creating task...");
  const result = await query({
    prompt,
    model,
    resolution,
    duration,
    ratio,
    seed
  });

  const taskId = result.task_id;
  if (!taskId) {
    throw new Error("Task ID not found in the response.");
  }
  console.log(`Task ID: ${taskId}`);

  const task = await pollTask(taskId);
  if (task.status === "success") {
    console.log("Task completed successfully.");
  }
  return task;
}

// 导出函数供 skill 使用
module.exports = { generate, pollTask, query };

// 直接执行时的入口
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {};

  // 显示帮助信息
  if (args.includes("--help") || args.includes("-h")) {
    console.log(`
HappyHorse Video Generator
`);
    console.log(`Usage: node cli.js [options] [prompt]\n`);
    console.log(`Options:`);
    console.log(`  --prompt <text>     Video description (default: "视频提示词")`);
    console.log(`  --model <name>      Model name (default: "HappyHorse-1.0")`);
    console.log(`  --resolution <res>  Video resolution (default: "720P")`);
    console.log(`  --duration <secs>   Video duration in seconds (default: 5)`);
    console.log(`  --ratio <ratio>     Video aspect ratio (default: "16:9")`);
    console.log(`  --seed <number>     Random seed (default: 0)`);
    console.log(`  --help, -h          Show this help message\n`);
    console.log(`Examples:`);
    console.log(`  node cli.js "A beautiful sunset"`);
    console.log(`  node cli.js --prompt "A cat playing piano" --duration 10\n`);
    console.log(`Environment Variables:`);
    console.log(`  GITEE_API_TOKEN (required)  Your Gitee AI API token\n`);
    process.exit(0);
  }

  // 解析命令行参数
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--prompt" && args[i + 1]) {
      options.prompt = args[++i];
    } else if (args[i] === "--model" && args[i + 1]) {
      options.model = args[++i];
    } else if (args[i] === "--resolution" && args[i + 1]) {
      options.resolution = args[++i];
    } else if (args[i] === "--duration" && args[i + 1]) {
      options.duration = parseInt(args[++i], 10);
    } else if (args[i] === "--ratio" && args[i + 1]) {
      options.ratio = args[++i];
    } else if (args[i] === "--seed" && args[i + 1]) {
      options.seed = parseInt(args[++i], 10);
    }
  }

  // 如果没有通过命令行指定 prompt，且有位置参数，使用第一个位置参数作为 prompt
  if (!options.prompt && args.length > 0 && !args[0].startsWith("--")) {
    options.prompt = args[0];
  }

  generate(options).catch(console.error);
}