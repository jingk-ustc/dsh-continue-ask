# dsh-continue-ask

A lightweight "select and explain" plugin for [DeepSeek Harness](https://github.com/deepseek-ai/dsh) (DSH).

Select a word, phrase, sentence, code fragment, or error message in a conversation, then click **Continue Ask** next to it. The plugin spawns an independent child Session (via native spawn) that explains the selection using its position in the original message and a small amount of local context. It never modifies the original conversation and never sends a settlement notice back to the parent Agent.

![Continue Ask demo: select text, click Continue Ask, and read the explanation in the child session](https://raw.githubusercontent.com/jingk-ustc/dsh-continue-ask/main/docs/media/continue-ask.gif)

## Walkthrough

1. Select text in a conversation. A small action bar appears; click **Continue Ask**.

   ![Selecting text and clicking Continue Ask](https://raw.githubusercontent.com/jingk-ustc/dsh-continue-ask/main/docs/media/01-select-continue-ask.png)

2. A child Session opens. The request is collapsed to a Continue Ask row that expands to show the source location and the selection; the session header lists Continue Ask child Sessions.

   ![Collapsed Continue Ask request and the child-session tree](https://raw.githubusercontent.com/jingk-ustc/dsh-continue-ask/main/docs/media/02-collapsed-request-and-session-tree.png)

3. The explanation appears below. Follow-up questions stay in the same explanatory role.

   ![Explanation in the Continue Ask child session](https://raw.githubusercontent.com/jingk-ustc/dsh-continue-ask/main/docs/media/03-explanation-in-child-session.png)

## Features

- **Explain in place** — one click on the selected text opens an explanation in a side Session.
- **Dedicated preset** — the child Session uses the fixed `continue-ask` Agent preset, so identity and behavior boundaries stay stable.
- **Context, not history** — the request carries only the source Session, the source message location, the selection, and local surrounding context; the original conversation history is not copied.
- **Bounded tools** — when local material is insufficient, the child Session may use `read_session` to read the smallest useful part of the source conversation, `read` to read explicitly referenced local text files, and `web_search` / `web_fetch` to verify public facts. File editing, command execution, terminals, image reading, computer control, and sub-agents are not available.
- **Collapsed request** — the initial explanation request enters the child Session as a DSH trigger context, so the conversation shows a collapsed Continue Ask request that expands to reveal the selection and location.
- **Follow-ups** — ask further questions in the same child Session; answers stay in the explanatory role.
- **Session tree** — child Continue Ask Sessions are listed and reachable from the session header.
- **Bounded recursion** — Continue Ask Sessions can recurse up to 10 levels deep.
- **Localized** — English and Chinese UI.

## Requirements

- DeepSeek Harness `^0.4.0-rc.1` (declared in `engines.dsh`).
- Node.js `^22.19.0 || >=24.0.0`.

## Install

### In the DSH GUI

Open **Plugins** → **Add plugin**, enter the package name, and select **Install**:

```text
dsh-continue-ask
```

The same field also accepts the GitHub repository address or a local directory path. If you install through a registry mirror, pick it in the install source selector.

### From the command line

From the npm registry, in the DSH profile you use:

```sh
dsh plugin add dsh-continue-ask --profile <profile>
```

Or from a local checkout:

```sh
dsh plugin add /absolute/path/to/dsh-continue-ask --profile <profile>
```

The bundle patch inserts three rows: the plugin itself, the auxiliary model slot it uses, and the `continue-ask` Agent preset. Enable the bundle in **Plugins** if it arrives disabled.

## How it works

1. The user selects text in a conversation and clicks **Continue Ask**.
2. The plugin creates a new child Session with `origin: 'side'` and `agentPreset: 'continue-ask'`, pointing at the source Session.
3. The first user message carries the selection and its location; the `continue-ask` preset Assistant answers with a concise, wiki-style explanation that preserves the meaning of the selection in its original context.
4. The child Session stays independent: it does not alter the parent conversation, does not delegate, and does not message the parent.

See [docs/DETAIL.md](docs/DETAIL.md) for the design notes and [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for implementation details.

## License

[MIT](LICENSE)
