window.__ModuleLoader__.load({
  id: 'dsh-continue-ask',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'continue-ask'
    const LOCALES = {
      zh: {
        action: '继续问', actionTitle: '创建解释这段文字的继续问会话', creating: '创建中…',
        actionError: '继续问失败', actionNotMatched: '继续问命令未匹配，请稍后重试。', settings: '继续问设置', depthHelp: '继续问会话的独立最大递归深度（1–10）。', depth: '最大递归深度', save: '保存',
        saved: '已保存', saveFailed: '保存失败', invalidDepth: '请输入 1 到 10 的整数。', treeTitle: '继续问子会话', treeTooltip: '查看继续问', empty: '暂无继续问子会话',
        treeTotal: '共 {count} 个',
        expand: '展开继续问子会话', collapse: '折叠继续问子会话',
        openAside: '在侧边栏打开', untitled: '标题暂不可用', running: '运行中', idle: '空闲', done: '已完成', now: '刚刚',
        minutes: '{n}分钟前', hours: '{n}小时前', days: '{n}天前', months: '{n}个月前', years: '{n}年前',
        hoverRunning: '正在运行', hoverInactive: '当前未运行', hoverContinuable: '可继续', hoverTokens: '{value} tok',
        durationSeconds: '{seconds}秒', durationMinutes: '{minutes}分{seconds}秒', durationHours: '{hours}小时{minutes}分', durationDays: '{days}天{hours}小时',
        commandUnavailable: '子会话暂不可用', commandOpen: '打开继续问子会话：{title}',
      },
      en: {
        action: 'Continue Ask', actionTitle: 'Explain this selection in a Continue Ask session', creating: 'Creating…',
        actionError: 'Continue Ask failed', actionNotMatched: 'Continue Ask command was not matched. Please retry.', settings: 'Continue Ask settings', depthHelp: 'Independent maximum recursion depth for Continue Ask sessions (1–10).', depth: 'Maximum recursion depth', save: 'Save',
        saved: 'Saved', saveFailed: 'Save failed', invalidDepth: 'Enter an integer from 1 to 10.', treeTitle: 'Continue Ask sessions', treeTooltip: 'View Continue Ask', empty: 'No Continue Ask sessions',
        treeTotal: '{count} total',
        expand: 'Expand Continue Ask sessions', collapse: 'Collapse Continue Ask sessions',
        openAside: 'Open in sidebar', untitled: 'Title unavailable', running: 'Running', idle: 'Idle', done: 'Completed', now: 'now',
        minutes: '{n}m ago', hours: '{n}h ago', days: '{n}d ago', months: '{n}mo ago', years: '{n}y ago',
        hoverRunning: 'running', hoverInactive: 'not running', hoverContinuable: 'continuable', hoverTokens: '{value} tok',
        durationSeconds: '{seconds}s', durationMinutes: '{minutes}m {seconds}s', durationHours: '{hours}h {minutes}m', durationDays: '{days}d {hours}h',
        commandUnavailable: 'Session unavailable', commandOpen: 'Open Continue Ask session: {title}',
      },
    }

    // Match the native Quote text button inside the selection pill.
    const SELECTION_ACTION_STYLES = `
      .ca-selection-action {
        padding: 5px 10px;
        border: 0;
        border-radius: 0;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: var(--dsw-font-xs-13);
        white-space: nowrap;
        cursor: pointer;
      }
      .ca-selection-action:enabled:focus-visible {
        background: var(--dsw-alias-button-floating-hover);
      }
      @media (hover: hover) {
        .ca-selection-action:enabled:hover {
          background: var(--dsw-alias-button-floating-hover);
        }
      }
      .ca-selection-action:disabled {
        cursor: default;
        opacity: 0.5;
      }
    `

    function ContinueAskAction(props) {
      const { readText, clearSelection, dismiss, create, sessionId, t = key => LOCALES.zh[key] ?? key } = props
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const text = readText()
      const canUse = text !== null && text.trim() !== '' && !busy
      const onClick = async () => {
        if (!canUse) return
        setBusy(true)
        setError('')
        try {
          const payload = JSON.stringify(selectionPayload(text, sessionId))
          const result = await create(`/continue-ask ${payload}`)
          if (result?.ok === false) throw new Error(result.error?.message ?? '继续问命令执行失败')
          if (!result?.value?.matched) throw new Error(t('actionNotMatched'))
          clearSelection()
          dismiss()
        } catch (reason) {
          setError(reason?.message ?? t('actionError'))
        } finally {
          setBusy(false)
        }
      }
      return h(React.Fragment, null,
        h('style', null, SELECTION_ACTION_STYLES),
        h('button', {
          type: 'button',
          className: 'ca-selection-action',
          disabled: !canUse,
          onPointerDown: event => { event.preventDefault() },
          onClick,
          title: t('actionTitle'),
          'aria-label': busy ? t('creating') : t('action'),
        }, busy ? t('creating') : t('action'), error ? h('span', { role: 'alert', 'aria-live': 'assertive', style: { marginLeft: 8, color: 'var(--dsw-alias-color-text-danger)' } }, error) : null),
      )
    }

    function selectionPayload(text, sessionId) {
      const selection = globalThis.getSelection?.()
      const range = selection?.rangeCount === 1 ? selection.getRangeAt(0) : null
      const source = range?.commonAncestorContainer?.nodeType === 1
        ? range.commonAncestorContainer.closest?.('[data-text-interaction-source]')
        : range?.commonAncestorContainer?.parentElement?.closest?.('[data-text-interaction-source]')
      if (!source) throw new Error('Continue Ask 仅支持 DSH 原生可引用的用户或助手正文。')
      const beforeRange = range && source ? range.cloneRange() : null
      const afterRange = range && source ? range.cloneRange() : null
      let before = ''
      let after = ''
      let beforeLength = 0
      if (source && beforeRange && afterRange) {
        beforeRange.selectNodeContents(source)
        beforeRange.setEnd(range.startContainer, range.startOffset)
        afterRange.selectNodeContents(source)
        afterRange.setStart(range.endContainer, range.endOffset)
        const fullBefore = beforeRange.toString()
        beforeLength = fullBefore.length
        before = fullBefore.slice(-3000)
        after = afterRange.toString().slice(0, 3000)
      }
      const node = source?.closest?.('[data-chat-node-key]')
      const turnNode = source?.closest?.('[data-chat-turn]')
      const sourceRole = source.closest?.('[data-message-bubble]') ? 'user' : 'assistant'
      return {
        text,
        source_session_id: sessionId,
        ...(node?.getAttribute('data-chat-node-key') ? { source_message_id: node.getAttribute('data-chat-node-key') } : {}),
        ...(turnNode?.getAttribute('data-chat-turn') ? { source_turn: Number(turnNode.getAttribute('data-chat-turn')) } : {}),
        source_role: sourceRole,
        start_offset: beforeLength,
        end_offset: beforeLength + text.length,
        before,
        after,
      }
    }

    function ContinueAskConfig(props) {
      const form = props.form
      const state = form?.state
      const value = state?.value ?? {}
      const [depth, setDepth] = React.useState(String(value.maxDepth ?? 10))
      const [status, setStatus] = React.useState('')
      const [saving, setSaving] = React.useState(false)
      const t = props.t ?? (key => LOCALES.zh[key] ?? key)
      React.useEffect(() => { if (state?.value?.maxDepth !== undefined) setDepth(String(state.value.maxDepth)) }, [state?.value?.maxDepth])
      if (props.view !== 'page' || form === undefined) return null
      const save = async () => {
        const parsed = Number(depth)
        if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > 10) { setStatus(t('invalidDepth')); return }
        setSaving(true); setStatus('')
        try { setStatus(await form.mutate([{ op: 'set', path: ['maxDepth'], value: parsed }], state?.revision) ? t('saved') : t('saveFailed')) }
        catch { setStatus(t('saveFailed')) }
        finally { setSaving(false) }
      }
      return h('section', { style: { padding: 16, borderRadius: 10, background: 'var(--dsw-alias-color-bg-secondary)' } },
        h('h3', { style: { margin: '0 0 8px' } }, t('settings')),
        h('p', { style: { margin: '0 0 12px', color: 'var(--dsw-alias-color-text-secondary)' } }, t('depthHelp')),
        h('label', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
          h('span', null, t('depth')),
          h('input', { type: 'number', min: 1, max: 10, step: 1, value: depth, disabled: state?.writable === false, onChange: event => setDepth(event.target.value), style: { width: 90 } }),
          h('button', { type: 'button', disabled: state?.writable === false || saving, onClick: save }, saving ? t('creating') : t('save')),
        ),
        status ? h('div', { role: 'status', 'aria-live': 'polite', style: { marginTop: 8, color: status === t('saveFailed') ? 'var(--dsw-alias-color-text-danger)' : 'var(--dsw-alias-color-text-secondary)' } }, status) : null,
      )
    }

    const SUBAGENT_CHAT_ADDRESS = 'dsh-resource://subagentchat/session/'
    const sessionChatAddress = sessionId => `${SUBAGENT_CHAT_ADDRESS}${encodeURIComponent(sessionId)}`

    // Match the native one-line CommandStatusRow; only the summary is actionable.
    const COMMAND_STYLES = `
      .ca-command-row { display: flex; align-items: center; min-width: 0; height: calc(24px + var(--dsh-content-font-delta, 0px)); color: var(--dsw-alias-label-tertiary); font-size: var(--dsh-content-font-size-secondary, 13px); line-height: calc(24px + var(--dsh-content-font-delta, 0px)); font-weight: 400; transition: color 100ms ease; }
      .ca-command-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; width: calc(16px + var(--dsh-content-font-delta, 0px)); height: calc(16px + var(--dsh-content-font-delta, 0px)); margin-inline-end: 6px; }
      .ca-command-icon svg { width: calc(14px + var(--dsh-content-font-delta, 0px)); height: calc(14px + var(--dsh-content-font-delta, 0px)); }
      .ca-command-label { flex: none; }
      .ca-command-separator { flex: none; width: 2px; height: 2px; margin: 0 8px; border-radius: 1px; background: var(--dsw-alias-label-caption); }
      .ca-command-summary { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ca-command-summary[data-error] { color: var(--dsw-alias-state-error-primary); }
      button.ca-command-summary { border: 0; padding: 0; background: transparent; color: inherit; font: inherit; text-align: start; cursor: pointer; }
      button.ca-command-summary:focus-visible { color: var(--dsw-alias-label-secondary); text-decoration: underline; outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px; }
      @media (hover: hover) {
        .ca-command-row:hover { color: var(--dsw-alias-label-secondary); }
        button.ca-command-summary:hover { text-decoration: underline; }
      }
      @media (prefers-reduced-motion: reduce) { .ca-command-row { transition: none; } }
    `

    function commandChildId(outcome) {
      if (outcome?.kind !== 'success' || typeof outcome.text !== 'string') return null
      try {
        const result = JSON.parse(outcome.text)
        return typeof result?.childId === 'string' && result.childId ? result.childId : null
      } catch {
        return null
      }
    }

    function continueAskCommandChild(state, parentId, childId) {
      if (!childId || !Object.hasOwn(state.byId, childId)) return null
      const row = state.byId[childId]
      const preset = row.projectionValues?.agentPreset ?? state.projectionsBySession?.[childId]?.values?.agentPreset
      return row.origin === 'side' && row.parentId === parentId && preset === NS ? row : null
    }

    function ContinueAskCommandRow({ node, sessionId, useSessions, useSessionAccess, uiWorkspace, t }) {
      const { outcome } = node
      const id = commandChildId(outcome)
      const child = useSessions(state => continueAskCommandChild(state, sessionId, id))
      const canRead = useSessionAccess(child?.id ?? sessionId, 'session/events')
      const failed = outcome?.kind === 'error'
      const available = child && canRead && child.formatStatus !== 'migration-required'
      const summary = !outcome ? t('creating')
        : failed ? outcome.text || t('actionError')
          : available ? child.title?.trim() || t('untitled') : t('commandUnavailable')
      return h(React.Fragment, null,
        h('style', null, COMMAND_STYLES),
        h('div', { className: 'ca-command-row' },
          h('span', { className: 'ca-command-icon', 'aria-hidden': true },
            h('svg', { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 },
              h('path', { d: 'M2 3L7 8L2 13M9 13H14', vectorEffect: 'non-scaling-stroke' }),
            ),
          ),
          h('span', { className: 'ca-command-label' }, t('action')),
          h('span', { className: 'ca-command-separator', 'aria-hidden': true }),
          available ? h('button', { type: 'button', className: 'ca-command-summary', title: summary,
            'aria-label': t('commandOpen', { title: summary }), onClick: () => uiWorkspace.openSession(child.id),
          }, summary) : h('span', { className: 'ca-command-summary', title: summary, 'data-error': failed || undefined }, summary),
        ),
      )
    }

    function groupContinueAskRows(byId, projectionsBySession) {
      const byParent = new Map()
      for (const row of Object.values(byId)) {
        const preset = row.projectionValues?.agentPreset ?? projectionsBySession?.[row.id]?.values?.agentPreset
        if (row.origin !== 'side' || !row.parentId || preset !== NS) continue
        const siblings = byParent.get(row.parentId) ?? []
        siblings.push(row)
        byParent.set(row.parentId, siblings)
      }
      for (const siblings of byParent.values()) siblings.sort((a, b) => b.updatedAt - a.updatedAt)
      return byParent
    }

    function countContinueAskDescendants(byParent, sessionId) {
      const seen = new Set([sessionId])
      const visit = parent => {
        for (const row of byParent.get(parent) ?? []) {
          if (seen.has(row.id)) continue
          seen.add(row.id)
          visit(row.id)
        }
      }
      visit(sessionId)
      return seen.size - 1
    }

    const TREE_STYLES = `
      .ca-tree-entry { position: relative; display: inline-flex; }
      .ca-tree-trigger, .ca-tree-icon, .ca-tree-name { display: inline-flex; align-items: center; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
      .ca-tree-trigger { justify-content: center; width: 36px; height: 28px; padding: 0; border-radius: var(--dsw-radius-sm); color: var(--dsw-alias-label-primary); }
      .ca-tree-trigger[aria-expanded=true] { background: var(--dsw-alias-interactive-bg-hover); }
      @media (hover: hover) {
        .ca-tree-trigger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
        .ca-tree-trigger[aria-expanded=true]:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }
      }
      .ca-tree-trigger:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }
      .ca-tree-tip { position: absolute; z-index: 2; inset-block-start: calc(100% + 8px); inset-inline-start: 50%; transform: translateX(-50%); padding: 3px 7px; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-tooltip-bg); color: var(--dsw-alias-tooltip-label); font-size: 13px; line-height: 20px; white-space: nowrap; visibility: hidden; pointer-events: none; }
      @media (hover: hover) { .ca-tree-trigger:not([aria-expanded=true]):hover + .ca-tree-tip { visibility: visible; transition: visibility 0s 500ms; } }
      .ca-tree-trigger:not([aria-expanded=true]):focus-visible + .ca-tree-tip { visibility: visible; }
      .ca-tree-popover { position: fixed; inset: auto; top: var(--ca-tree-top, 48px); right: var(--ca-tree-right, 8px); box-sizing: border-box; width: min(300px, calc(100vw - 16px)); max-height: min(360px, calc(100dvh - var(--ca-tree-top, 48px) - 8px)); margin: 0; padding: 8px; overflow: auto; overscroll-behavior: contain; border: 0; border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-panel); font: var(--dsw-font-xs-13); }
      .ca-tree-heading { display: flex; align-items: center; gap: 6px; min-height: 24px; margin: 0; padding: 0 6px; color: var(--dsw-alias-label-secondary); font: var(--dsw-font-xxs-12); font-weight: 500; }
      .ca-tree-total { display: inline-flex; flex: none; align-items: center; justify-content: center; box-sizing: border-box; min-width: 16px; height: 16px; padding: 0 5px; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 500; font-variant-numeric: tabular-nums; line-height: 16px; }
      .ca-tree-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
      .ca-tree-empty { margin: 0; padding: 4px 6px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 20px; }
      .ca-tree-list { margin: 0; padding: 0; list-style: none; }
      .ca-tree-list .ca-tree-list { padding-inline-start: 12px; }
      .ca-tree-row { display: flex; align-items: center; gap: 8px; box-sizing: border-box; min-width: 0; min-height: 28px; padding: 4px 6px; border-radius: var(--dsw-radius-sm); color: var(--dsw-alias-label-primary); font: var(--dsw-font-xs-13); }
      @media (hover: hover) { .ca-tree-row:hover { background: var(--dsw-alias-interactive-bg-hover); } }
      .ca-tree-entry button:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px; }
      .ca-tree-entry .ca-tree-row:has(> .ca-tree-name:focus-visible) { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px; }
      .ca-tree-entry .ca-tree-name:focus-visible { outline: none; }
      .ca-tree-name { flex: 1 1 auto; min-width: 0; gap: 8px; margin-block: -4px; padding: 4px 0; text-align: start; }
      .ca-tree-title { flex: 1 1 auto; min-width: 0; overflow: hidden; font-size: 13px; line-height: 20px; text-overflow: ellipsis; white-space: nowrap; }
      .ca-tree-time { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 20px; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .ca-tree-status { display: grid; flex: none; place-items: center; width: 16px; height: 20px; }
      .ca-tree-icon { flex: none; width: 24px; height: 24px; margin: -4px; padding: 0; justify-content: center; border-radius: var(--dsw-radius-xs); color: var(--dsw-alias-label-tertiary); }
      .ca-tree-spacer { flex: none; width: 16px; }
      .ca-tree-icon:hover, .ca-tree-icon:focus-visible { color: var(--dsw-alias-label-primary); }
      .ca-tree-icon[aria-expanded=true] svg { transform: rotate(90deg); }
      .ca-tree-glyph { display: block; flex: none; color: var(--dsw-alias-label-tertiary); }
      .ca-tree-glyph[data-state=done] { color: var(--dsw-alias-state-success-primary); }
      .ca-tree-glyph[data-state=running] { animation: ca-tree-spin 1.5s linear infinite; }
      @keyframes ca-tree-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .ca-tree-glyph[data-state=running] { animation: none; } }
      .ca-tree-details { position: fixed; inset: auto; box-sizing: border-box; width: 244px; height: auto; margin: 0; padding: 12px 16px; overflow: visible; border: 0; border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-panel); user-select: text; }
      .ca-tree-details:popover-open { display: flex; flex-direction: column; gap: 8px; }
      /* Follow the Session panel's start-preferred compact HoverCard. */
      .ca-tree-details {
        position-area: inline-start span-block-end;
        inset-block: 0 8px;
        inset-inline: 8px 16px;
        position-try-fallbacks: --ca-tree-card-low-start, --ca-tree-card-below, --ca-tree-card-above, --ca-tree-card-held;
      }
      @position-try --ca-tree-card-low-start { position-area: inline-start span-all; align-self: end; }
      @position-try --ca-tree-card-below { position-area: block-end span-inline-end; inset: 8px 8px 8px 0; }
      @position-try --ca-tree-card-above { position-area: block-start span-inline-end; inset: 8px 8px 8px 0; }
      @position-try --ca-tree-card-held { position-area: span-all; justify-self: end; align-self: end; }
      @supports not ((position-area: inline-start span-block-end) and (position-try-fallbacks: --ca-tree-card-held)) {
        .ca-tree-details { inset: auto 8px 8px auto; }
      }
      .ca-tree-detail-title { flex: none; margin: 0; font-size: 14px; line-height: 20px; overflow-wrap: anywhere; }
      .ca-tree-detail-state { display: flex; flex: none; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 20px; }
      .ca-tree-detail-separator { opacity: 0.6; }
      .ca-tree-detail-facts { display: flex; align-items: center; flex-wrap: wrap; gap: 0 12px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 20px; font-variant-numeric: tabular-nums; }
      .ca-tree-detail-fact { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
    `

    function treeIcon(path, size = 14) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.15, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d: path }))
    }

    function statusGlyph(state) {
      const stroke = { stroke: 'currentColor', strokeWidth: 1.333 }
      return h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', className: 'ca-tree-glyph', 'data-state': state, 'aria-hidden': true },
        h('circle', { cx: 8, cy: 8, r: 6.333, ...stroke, opacity: state === 'running' ? 0.3 : undefined }),
        h('path', { d: state === 'done' ? 'M5.25 8.15L7.1 10L10.95 6.15' : state === 'running' ? 'M8 1.667a6.333 6.333 0 0 1 6.333 6.333' : 'M5.35 8H10.65', ...stroke, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function timeLabel(timestamp, now, t) {
      if (!Number.isFinite(timestamp) || timestamp <= 0) return null
      const seconds = Math.max(0, (now - timestamp) / 1000)
      for (const [size, unit] of [[31536000, 'years'], [2592000, 'months'], [86400, 'days'], [3600, 'hours'], [60, 'minutes']]) {
        if (seconds >= size) return t(unit, { n: Math.floor(seconds / size) })
      }
      return t('now')
    }

    function hoverDuration(ms, t) {
      const totalSeconds = Math.floor(ms / 1000)
      const seconds = totalSeconds % 60
      const totalMinutes = Math.floor(totalSeconds / 60)
      const minutes = totalMinutes % 60
      const totalHours = Math.floor(totalMinutes / 60)
      if (totalHours >= 24) return t('durationDays', { days: Math.floor(totalHours / 24), hours: totalHours % 24 })
      if (totalHours > 0) return t('durationHours', { hours: totalHours, minutes })
      if (totalMinutes > 0) return t('durationMinutes', { minutes, seconds })
      return t('durationSeconds', { seconds })
    }

    function hoverTokens(usage, t) {
      if (!usage) return null
      const total = usage.uncachedInputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens
      if (!Number.isFinite(total) || total <= 0) return null
      const compact = value => value >= 100 ? Math.round(value) : Math.round(value * 10) / 10
      const value = total < 1000 ? total : total < 1_000_000 ? `${compact(total / 1000)}K` : `${compact(total / 1_000_000)}M`
      return t('hoverTokens', { value })
    }

    function hoverDetailsOf(row, timing, usage, canPrompt, now, t) {
      const state = row.running ? 'ongoing' : timing?.completed ? 'done' : 'idle'
      const activity = t(state === 'ongoing' ? 'hoverRunning' : state === 'done' ? 'done' : 'hoverInactive')
      const label = canPrompt ? `${activity} · ${t('hoverContinuable')}` : activity
      const time = row.running
        ? (Number.isFinite(timing?.startedAt) ? hoverDuration(Math.max(0, now - timing.startedAt), t) : undefined)
        : timeLabel(timing?.endedAt, now, t) ?? undefined
      const facts = []
      const tokens = hoverTokens(usage, t)
      if (tokens) facts.push({ kind: 'tokens', label: tokens })
      if (!row.running && Number.isFinite(timing?.endedAt) && Number.isFinite(timing?.durationMs)) {
        facts.push({ kind: 'duration', label: hoverDuration(timing.durationMs, t) })
      }
      return { title: row.title?.trim() || t('untitled'), status: { state, label, time }, facts }
    }

    function LocalRowDetails({ title, status, facts }) {
      return h(React.Fragment, null,
        h('p', { className: 'ca-tree-detail-title' }, title),
        h('div', { className: 'ca-tree-detail-state' }, statusGlyph(status.state === 'ongoing' ? 'running' : status.state), h('span', null, status.label),
          status.time && h(React.Fragment, null, h('span', { className: 'ca-tree-detail-separator', 'aria-hidden': true }, '·'), h('span', { className: 'ca-tree-time' }, status.time)),
        ),
        facts.length > 0 && h('div', { className: 'ca-tree-detail-facts' }, facts.map(fact => h('span', { key: fact.kind, className: 'ca-tree-detail-fact' },
          treeIcon(fact.kind === 'tokens'
            ? 'M2.5 4c0-1.1 2.46-2 5.5-2s5.5.9 5.5 2S11.04 6 8 6s-5.5-.9-5.5-2Zm0 0v8c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2V4M2.5 8c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2'
            : 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0-10v4l2.5 1.5'),
          fact.label,
        ))),
      )
    }

    function ContinueAskRowDetails({ cardRef, anchor, anchorName, row, projection, useSessionAccess, refreshProjections, renderFactorySlot, t, onPointerEnter, onPointerLeave }) {
      const [now, setNow] = React.useState(Date.now)
      const canPrompt = useSessionAccess?.(row.id, 'session/prompt') === true
        && row.formatStatus !== 'migration-required' && projection?.state !== 'migration-required'
      const timing = projection?.values?.continueAskHoverTiming ?? row.projectionValues?.continueAskHoverTiming
      const usage = projection?.values?.tokenUsage ?? row.projectionValues?.tokenUsage
      const needsProjection = (!timing || !usage) && row.formatStatus !== 'migration-required'
      React.useEffect(() => {
        if (needsProjection) void refreshProjections(row.id).catch(() => {})
      }, [needsProjection, refreshProjections, row.id])
      React.useEffect(() => {
        setNow(Date.now())
        const timer = setInterval(() => setNow(Date.now()), row.running ? 1000 : 30_000)
        return () => clearInterval(timer)
      }, [row.running])
      React.useLayoutEffect(() => {
        const card = cardRef.current
        const panel = anchor?.closest('.ca-tree-popover')
        if (!card || !panel?.matches(':popover-open')) return
        card.showPopover()
        const hide = () => {
          if (card.matches(':popover-open')) card.hidePopover()
        }
        const beforeToggle = event => { if (event.newState === 'closed') hide() }
        panel.addEventListener('beforetoggle', beforeToggle)
        return () => {
          panel.removeEventListener('beforetoggle', beforeToggle)
          hide()
        }
      }, [anchor, cardRef])
      const props = hoverDetailsOf(row, timing, usage, canPrompt, now, t)
      const fallback = h(LocalRowDetails, props)
      return h('div', { className: 'ca-tree-details', popover: 'manual', ref: cardRef, style: { positionAnchor: anchorName }, 'aria-hidden': true, onPointerEnter, onPointerLeave },
        renderFactorySlot?.('conversation.session.panel.details', props, { fallback }) ?? fallback,
      )
    }

    function ContinueAskTree({ sessionId, useSessions, useSessionAccess, refreshProjections, renderFactorySlot, uiWorkspace, sidebarRight, t, close }) {
      const byId = useSessions(state => state.byId)
      const projections = useSessions(state => state.projectionsBySession)
      const byParent = React.useMemo(() => groupContinueAskRows(byId, projections), [byId, projections])
      const total = React.useMemo(() => countContinueAskDescendants(byParent, sessionId), [byParent, sessionId])
      const [expanded, setExpanded] = React.useState(() => new Set())
      const [now, setNow] = React.useState(Date.now)
      const [details, setDetails] = React.useState(null)
      const anchorName = `--ca-tree-row-${React.useId().replace(/[^\w-]/g, '')}`
      const cardRef = React.useRef(null)
      const hoverTimer = React.useRef(null)
      const keepPreview = () => clearTimeout(hoverTimer.current)
      const cancelPreview = () => {
        keepPreview()
        setDetails(null)
      }
      const leavePreview = () => {
        keepPreview()
        hoverTimer.current = setTimeout(() => setDetails(null), 200)
      }
      const showPreview = (anchor, id, delay) => {
        keepPreview()
        if (delay === 0 || details) setDetails({ anchor, id })
        else hoverTimer.current = setTimeout(() => {
          if (anchor?.isConnected) setDetails({ anchor, id })
        }, delay)
      }
      React.useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 30_000)
        return () => {
          clearInterval(timer)
          clearTimeout(hoverTimer.current)
        }
      }, [])
      const toggle = id => setExpanded(previous => {
        const next = new Set(previous)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
      const chevron = treeIcon('m6 4 4 4-4 4')
      const renderLevel = (parent, ancestors) => {
        const rows = (byParent.get(parent) ?? []).filter(row => !ancestors.has(row.id))
        const isBranch = row => (byParent.get(row.id) ?? []).some(child => child.id !== row.id && !ancestors.has(child.id))
        const hasBranch = rows.some(isBranch)
        return h('ul', { className: 'ca-tree-list' }, rows.map(row => {
          const title = row.title?.trim() || t('untitled')
          const state = row.running ? 'running' : row.blank ? 'idle' : 'done'
          const hasChildren = isBranch(row)
          const isExpanded = hasChildren && expanded.has(row.id)
          return h('li', { key: row.id },
            h('div', { className: 'ca-tree-row', style: details?.id === row.id ? { anchorName } : undefined },
              hasChildren ? h('button', { type: 'button', className: 'ca-tree-icon', 'aria-label': t(isExpanded ? 'collapse' : 'expand'), 'aria-expanded': isExpanded, onClick: () => { cancelPreview(); toggle(row.id) } }, chevron) : hasBranch ? h('span', { className: 'ca-tree-spacer', 'aria-hidden': true }) : null,
              h('button', {
                type: 'button', className: 'ca-tree-name',
                onPointerEnter: event => {
                  if (event.pointerType === 'touch') return
                  if (event.pointerType === 'mouse' && !event.currentTarget.ownerDocument.defaultView?.matchMedia('(any-hover: hover)').matches) return
                  showPreview(event.currentTarget.parentElement, row.id, 500)
                },
                onPointerLeave: event => { if (!event.currentTarget.matches(':focus-visible')) leavePreview() },
                onFocus: event => { if (event.currentTarget.matches(':focus-visible')) showPreview(event.currentTarget.parentElement, row.id, 0) },
                onBlur: () => { if (!cardRef.current?.matches(':hover')) leavePreview() },
                onClick: () => { cancelPreview(); uiWorkspace.openSession(row.id); close() },
              },
                h('span', { className: 'ca-tree-status', role: 'img', 'aria-label': t(state) }, statusGlyph(state)),
                h('span', { className: 'ca-tree-title' }, title),
                h('span', { className: 'ca-tree-time' }, timeLabel(row.updatedAt, now, t)),
              ),
              h('button', { type: 'button', className: 'ca-tree-icon', 'aria-label': t('openAside'), title: t('openAside'), onClick: () => {
                cancelPreview()
                sidebarRight.openResource(sessionChatAddress(row.id), { kind: 'subagentchat', destination: 'sidebar' })
                close()
              } }, chevron),
            ),
            isExpanded ? renderLevel(row.id, new Set(ancestors).add(row.id)) : null,
          )
        }))
      }
      const detailRow = details && byId[details.id]
      return h(React.Fragment, null,
        h('h2', { className: 'ca-tree-heading' }, t('treeTitle'),
          total > 0 && h('span', { className: 'ca-tree-total' },
            h('span', { 'aria-hidden': true }, total),
            h('span', { className: 'ca-tree-sr-only' }, t('treeTotal', { count: total })),
          ),
        ),
        total > 0 ? renderLevel(sessionId, new Set([sessionId])) : h('p', { className: 'ca-tree-empty' }, t('empty')),
        total > 0 && detailRow && h(ContinueAskRowDetails, {
          key: details.id, cardRef, anchor: details.anchor, anchorName, row: detailRow, projection: projections?.[details.id],
          useSessionAccess, refreshProjections, renderFactorySlot, t,
          onPointerEnter: keepPreview, onPointerLeave: leavePreview,
        }),
      )
    }

    function ContinueAskHeaderUtility({ sessionId, useSessions, useSessionAccess, refreshProjections, renderFactorySlot, uiWorkspace, sidebarRight, t }) {
      const trigger = React.useRef(null)
      const panel = React.useRef(null)
      const panelId = `continue-ask-panel-${React.useId()}`
      const [open, setOpen] = React.useState(false)
      const place = React.useCallback(() => {
        const rect = trigger.current?.getBoundingClientRect()
        const surface = panel.current
        const viewport = surface?.ownerDocument.documentElement
        if (!rect || !viewport) return
        const maxRight = Math.max(8, viewport.clientWidth - Math.min(300, viewport.clientWidth - 16) - 8)
        surface.style.setProperty('--ca-tree-top', `${rect.bottom + 6}px`)
        surface.style.setProperty('--ca-tree-right', `${Math.max(8, Math.min(viewport.clientWidth - rect.right, maxRight))}px`)
      }, [])
      React.useEffect(() => {
        const surface = panel.current
        const view = surface?.ownerDocument.defaultView
        if (!surface || !view) return
        const sync = () => setOpen(surface.matches(':popover-open'))
        surface.addEventListener('toggle', sync)
        view.addEventListener('resize', place)
        return () => {
          surface.removeEventListener('toggle', sync)
          view.removeEventListener('resize', place)
        }
      }, [place])
      const label = t('treeTooltip')
      return h('div', { className: 'ca-tree-entry' },
        h('style', null, TREE_STYLES),
        h('button', { ref: trigger, type: 'button', className: 'ca-tree-trigger', 'aria-label': label, 'aria-expanded': open, 'aria-controls': panelId, 'aria-haspopup': 'dialog', popoverTarget: panelId, onClick: place },
          treeIcon('M4 2.5h8a2 2 0 0 1 2 2V9a2 2 0 0 1-2 2H7l-3.5 2.5V11Q2 10.65 2 9V4.5a2 2 0 0 1 2-2ZM5 8.75v-.5A1.75 1.75 0 0 1 6.75 6.5H11m-1.5-1.5L11 6.5 9.5 8', 16),
        ),
        h('span', { className: 'ca-tree-tip', 'aria-hidden': true }, label),
        h('div', { ref: panel, id: panelId, popover: 'auto', role: 'dialog', 'aria-label': t('treeTitle'), className: 'ca-tree-popover' },
          open ? h(ContinueAskTree, { sessionId, useSessions, useSessionAccess, refreshProjections, renderFactorySlot, uiWorkspace, sidebarRight, t,
            close: () => panel.current?.hidePopover() }) : null,
        ),
      )
    }

    return {
      inject: ['slots', 'sessions', 'uiWorkspace', 'sidebarRight', 'configForms', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, LOCALES), 'continue-ask: locale')
        const t = ctx.locale.bind(NS)
        const form = ctx.configForms.get('dsh-continue-ask')
        const refreshProjections = id => ctx.sessions.refreshProjections(id)
        ctx.slots.inject('conversation.chat.selection-actions', () => ctx.slots.register({
          name: 'conversation.chat.selection-actions', id: 'continue-ask', order: 20,
          inject: sessionId => ({
            create: async line => {
              const binding = ctx.sessions.binding(sessionId)
              if (!binding) throw new Error(`continue-ask: session ${String(sessionId)} unavailable`)
              return binding.session.command(line)
            },
            sessionId,
          }),
        }, ContinueAskAction))
        ctx.slots.inject('conversation.chat.commandview', () => ctx.slots.register({
          name: 'conversation.chat.commandview', key: NS, locale: NS,
          inject: () => ({ uiWorkspace: ctx.uiWorkspace }),
        }, ContinueAskCommandRow))
        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities', id: 'continue-ask-tree', order: -11,
          locale: NS,
          inject: () => ({ uiWorkspace: ctx.uiWorkspace, sidebarRight: ctx.sidebarRight, refreshProjections, t }),
        }, ContinueAskHeaderUtility))
        ctx.effect(() => ctx.configForms.whileServed(['dsh-continue-ask'], () => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config', key: 'dsh-continue-ask', inject: () => ({ t, form: { state: form.getSnapshot(), mutate: (ops, revision) => form.mutate(ops, revision) } }),
        }, ContinueAskConfig))), 'continue-ask: bundle config')

        // Unload drops live side sessions from the list; reload their persisted rows on activation.
        void ctx.sessions.refresh().catch(error => {
          console.warn('[continue-ask] Could not refresh the session list:', error)
        })
      },
    }
  },
})
