# Continue Ask

Continue Ask 是 DSH 中的轻量“点选即解释”工具。选中词、短语、句子、代码、错误或方案后，点击右上角 Continue Ask，系统会使用原生 spawn 创建独立 Continue Ask 子 Agent，并结合选区在原消息中的位置和局部前后文给出解释。

Continue Ask 使用专用 preset，固定身份和行为边界；动态请求只携带源 Session、源消息定位、选区和局部上下文，不复制原会话历史。局部资料不足且补读能影响释义时，可用 `read_session` 补读绑定的源会话，或用 `read` 读取明确引用的本地文本文件。需要查证公开资料时可用 `web_search` / `web_fetch`，不会开放文件编辑或命令执行工具。

初始解释请求以 DSH 的触发上下文方式进入子会话，用户看到的是折叠的 Continue Ask 请求，展开后才显示选区和定位信息，下面是正常解释结果。Continue Ask 不向父 Agent 发送 settlement notice，也不改变原会话的工作流。
