# dsh-continue-ask

[DeepSeek Harness](https://github.com/deepseek-ai/dsh)（DSH）的轻量「点选即解释」插件。

在会话中选中词、短语、句子、代码或错误信息后，点击旁边的 **继续问**（Continue Ask），插件会用原生 spawn 创建一个独立子会话，结合选区在原消息中的位置和少量局部上下文给出解释。它不修改原会话，也不向父 Agent 发送 settlement notice。

## 功能

- **就地解释** — 选中文字一键打开侧边会话中的解释。
- **专用 preset** — 子会话固定使用 `continue-ask` Agent preset，身份与行为边界稳定。
- **只带上下文，不带历史** — 请求只携带源会话、源消息定位、选区和局部上下文，不复制原会话历史。
- **受限工具集** — 局部资料不足时，可用 `read_session` 补读源会话的最小必要部分，用 `read` 读取被明确引用的本地文本文件，用 `web_search` / `web_fetch` 查证公开资料。不开放文件编辑、命令执行、终端、图片读取、电脑控制和子智能体。
- **折叠请求** — 初始解释请求以 DSH 触发上下文方式进入子会话，会话里显示折叠的 Continue Ask 请求，展开后可见选区与定位信息。
- **追问** — 在同一子会话继续提问，回答始终保持解释角色。
- **子会话树** — 会话头部可查看并进入 Continue Ask 子会话。
- **可配置深度** — 在插件设置里设置独立 Continue Ask 会话的最大递归深度（1–10）。
- **中英双语** — 界面文案支持中文与英文。

## 环境要求

- DeepSeek Harness `^0.4.0-rc.1`（见 `engines.dsh`）。
- Node.js `^22.19.0 || >=24.0.0`。

## 安装

从 npm 安装到当前使用的 DSH profile：

```sh
dsh plugin add dsh-continue-ask --profile <profile>
```

或从本地目录安装：

```sh
dsh plugin add /absolute/path/to/dsh-continue-ask --profile <profile>
```

也可以在 Desktop 或 Web 界面打开 **插件** > **添加插件**，选择 npm 包或本地目录。插件目录即包根目录，直接安装本仓库即可。

bundle patch 会插入三行：插件本身、它使用的辅助模型槽位，以及 `continue-ask` Agent preset。若插件安装后处于停用状态，请在 **插件** 页面启用。

## 配置

设置页提供一个选项：

| 键 | 默认值 | 含义 |
| --- | --- | --- |
| `maxDepth` | 3 | 独立 Continue Ask 会话的最大递归深度（1–10 的整数）。 |

## 工作原理

1. 用户在会话中选中文字并点击 **继续问**。
2. 插件创建一个 `origin: 'side'`、`agentPreset: 'continue-ask'` 的新子会话，并指向源会话。
3. 第一条用户消息携带选区及其位置；`continue-ask` preset 的助手给出简洁、保持选段原意的解释。
4. 子会话保持独立：不改变父会话，不委派，不向父会话发消息。

设计说明见 [docs/DETAIL.md](docs/DETAIL.md)，实现细节见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。

## 许可

[MIT](LICENSE)
