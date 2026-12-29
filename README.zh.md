# dsh-continue-ask

[DeepSeek Harness](https://github.com/deepseek-ai/dsh)（DSH）的轻量「点选即解释」插件。

在会话中选中词、短语、句子、代码或错误信息后，点击旁边的 **继续问**（Continue Ask），插件会用原生 spawn 创建一个独立子会话，结合选区在原消息中的位置和少量局部上下文给出解释。它不修改原会话，也不向父 Agent 发送 settlement notice。

![继续问演示：选中文字，点击继续问，在子会话中查看解释](https://raw.githubusercontent.com/jingk-ustc/dsh-continue-ask/main/docs/media/continue-ask.gif)

## 使用演示

1. 在会话中选中一段文字，会出现一个小操作条，点击 **继续问**（Continue Ask）。

   ![选中文字后点击继续问](https://raw.githubusercontent.com/jingk-ustc/dsh-continue-ask/main/docs/media/01-select-continue-ask.png)

2. 会打开一个子会话。请求折叠为一行 Continue Ask，展开后显示源位置和选区；会话头部列出 Continue Ask 子会话。

   ![折叠的继续问请求与子会话树](https://raw.githubusercontent.com/jingk-ustc/dsh-continue-ask/main/docs/media/02-collapsed-request-and-session-tree.png)

3. 下方给出解释。继续追问仍保持解释角色。

   ![继续问子会话中的解释](https://raw.githubusercontent.com/jingk-ustc/dsh-continue-ask/main/docs/media/03-explanation-in-child-session.png)

## 功能

- **就地解释** — 选中文字一键打开侧边会话中的解释。
- **专用 preset** — 子会话固定使用 `continue-ask` Agent preset，身份与行为边界稳定。
- **只带上下文，不带历史** — 请求只携带源会话、源消息定位、选区和局部上下文，不复制原会话历史。
- **受限工具集** — 局部资料不足时，可用 `read_session` 补读源会话的最小必要部分，用 `read` 读取被明确引用的本地文本文件，用 `web_search` / `web_fetch` 查证公开资料。不开放文件编辑、命令执行、终端、图片读取、电脑控制和子智能体。
- **折叠请求** — 初始解释请求以 DSH 触发上下文方式进入子会话，会话里显示折叠的 Continue Ask 请求，展开后可见选区与定位信息。
- **追问** — 在同一子会话继续提问，回答始终保持解释角色。
- **子会话树** — 会话头部可查看并进入 Continue Ask 子会话。
- **有界递归** — Continue Ask 子会话最多递归 10 层。
- **中英双语** — 界面文案支持中文与英文。

## 环境要求

- DeepSeek Harness `^0.4.0-rc.1`（见 `engines.dsh`）。
- Node.js `^22.19.0 || >=24.0.0`。

## 安装

### 在 DSH 界面里安装

打开 **插件** → **添加插件**，在输入框里填写包名，然后点 **安装**：

```text
dsh-continue-ask
```

同一个输入框也可以填 GitHub 仓库地址或本地目录路径。使用镜像源时，在「安装源」里选择对应的源即可。

### 从命令行安装

从 npm 安装到当前使用的 DSH profile：

```sh
dsh plugin add dsh-continue-ask --profile <profile>
```

或从本地目录安装：

```sh
dsh plugin add /absolute/path/to/dsh-continue-ask --profile <profile>
```

bundle patch 会插入三行：插件本身、它使用的辅助模型槽位，以及 `continue-ask` Agent preset。若插件安装后处于停用状态，请在 **插件** 页面启用。

## 工作原理

1. 用户在会话中选中文字并点击 **继续问**。
2. 插件创建一个 `origin: 'side'`、`agentPreset: 'continue-ask'` 的新子会话，并指向源会话。
3. 第一条用户消息携带选区及其位置；`continue-ask` preset 的助手给出简洁、保持选段原意的解释。
4. 子会话保持独立：不改变父会话，不委派，不向父会话发消息。

设计说明见 [docs/DETAIL.md](docs/DETAIL.md)，实现细节见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。

## 许可

[MIT](LICENSE)
