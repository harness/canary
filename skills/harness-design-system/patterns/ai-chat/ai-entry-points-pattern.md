Page-level patterns compose existing components. They add no new components and no new
tokens. Every name below is a real export from `@harnessio/ui/components` unless a line says
otherwise; run `node <skill folder>/scripts/describe-component.mjs <Export>` for its props (it reads the installed package types).

Labels, copy, routing, and data fetching are the consuming app's decision. This file fixes
structure and components, not wording.

# AI entry points

**Contents**

- [Anatomy](#anatomy)
- [Choosing an entry point](#choosing-an-entry-point)
- [Example](#example)
- [Do's and Don'ts](#dos-and-donts)
- [Accessibility](#accessibility)
- [Known gaps](#known-gaps)

**Use when:** the user is on a page or item where AI can help and needs a visible way in, such
as a failing pipeline, an empty list page or a YAML file with a selection. Also use it when the
AI should start with context the user would otherwise type (the page, the entity, the selected
lines), or when a list page has no conversation yet and the AI can offer one real, data-based
starting point.

**Do not use when:** the user needs to ask in their own words with nothing to scope (use the
always-visible chat panel in [ai-chat-pattern](./ai-chat-pattern.md); do not add a launcher for
every question), the task is repeatable and governed and needs no human steering (use a Pipeline
Worker Agent step), the task is scripting, CI or an external AI tool (use the CLI, API or MCP),
the user must enter a secret (use a secure form), or the user can already finish the task in
the UI and AI would only be decoration (add no entry point).

The separating question: does the user already have a specific thing in front of them, or are
they still looking for where to begin? A specific thing gets an entry on that thing. Otherwise
the always-visible chat panel is the way in.

Every entry point ends in the same chat panel, described in
[ai-chat-pattern](./ai-chat-pattern.md).

## Anatomy

1. **Chat panel**: always visible where chat is available. There is no on/off toggle in the
   header. The user can collapse it to the rail, where the control reads "Expand chat". The host
   app owns the open state.
2. **Context tag**: what the chat is scoped to, such as "All pipelines" or `@Pipeline.yaml#L15-17`.
   Shown in the composer with `PromptInput.Tags` and removed with `onRemove`. Context always goes
   in as a removable tag, never as hidden state. Pages register context with `usePageContext` from
   `@harnessio/ai-chat-core`.
3. **Welcome screen**: the first thing in the panel when there is no conversation yet. The host
   supplies it. It shows "How can I help you today?" and quick actions. Pages do not add their own
   on-screen messages to it.
4. **Quick-action chips**: outline buttons in the welcome screen. They come from the actions the
   page registers (`useQuickAction` in `@harnessio/ai-chat-core`), or three defaults ("List pipelines", "Ask a support question", "Analyze
   pipeline errors"). Each sends its prompt. Keep to three or fewer. A "More options" entry is
   planned for later use cases and does not exist yet.
5. **Inline AI entry** (optional): a secondary [Button](../../button/SKILL.md) with an AI icon and
   text on one entity, such as a failed run. It opens chat already scoped to that entity.
6. **Suggestion card** (optional): a suggested full question inside the conversation, shown as a
   greeting followed by one full-width outline button per suggestion.

An entry point may prefill the composer but does not send for the user, and always adds the
context tag.

## Choosing an entry point

- Ask, explore or compare across several things, with no single target: the chat panel.
- One action on one item the user is looking at: inline AI entry on that item.
- Lines or a file selected for the AI to look at: a reference tag in the composer
  (`@file#L15-17`).
- The next step is predictable from the page: quick-action chips.
- The work needs domain expertise through conversation: a named conversational agent inside
  chat.
- Repeatable, governed, non-conversational work: a Pipeline Worker Agent step, not an entry into
  chat.
- Many fields, review or a secret: a drawer or form.

Ambiguous cases:

- **One run failed**: inline AI entry on the failed run. Do not add a second on-screen AI message
  for the same failure.
- **The welcome screen and a conversational agent could both apply**: welcome screen first,
  agent second. Do not open a page with an agent the user did not choose.
- **An entry point could prefill a prompt and send it**: prefill, do not send. The scoped
  launcher fills the composer and always adds the context tag, and the user presses send. What
  goes into the composer depends on what the entry passes to the chat. Quick-action chips
  are the exception, because the user has chosen the action by clicking it.
- **The user clicks an inline entry while a conversation is open**: continue if it is about the
  same entity. Otherwise start a new chat with the new scope tag and keep the old one in
  history. Do not silently change the scope of a conversation the user is reading.
- **The panel is collapsed to the rail**: the control reads "Expand chat", with no badge or dot.
  Do not auto-expand it.
- **Quick-action chips or a suggestion card**: chips when the next step is predictable and the
  actions are short. A suggestion card when the next step is a full question. Do not show both
  under the same composer.
- **Selected YAML lines**: add a reference tag to the composer and let the user type. Do not open
  a new chat on selection, and do not send the lines for them.
- **Home page**: the home-page variant of the chat puts the welcome screen and chips in a
  centred row.

## Example

```tsx
import { Button } from '@harnessio/ui/components'

<Button variant="secondary" onClick={() => openChatScopedTo(failedRun)}>
  Ask Harness to troubleshoot this run
</Button>
```

The panel and its welcome screen come from the host app. See [ai-chat-pattern](./ai-chat-pattern.md).

Example copy:

- Inline entry: "Ask Harness to troubleshoot this build"

## Do's and Don'ts

### ✅ Do

- Keep the chat panel visible on every page where chat is available.
- Show scope as a removable tag in the composer, using the page or entity name.
- Use a secondary button for an inline AI entry when AI is not the page's primary action.
- Write invitations in the second or third person: "Ask Harness to troubleshoot this build",
  not "I can troubleshoot this build for you".
- Keep a non-AI path. The user can still do the task without opening chat.
- Reserve the AI icon and glow for real AI entry points, AI-generated content and active
  generation.
- Keep pre-filled context short and say why each piece is there.
- Move focus to the chat input when chat opens.

### ❌ Don't

- Don't put the AI icon or glow on upsell banners, empty-state decoration or non-AI
  automation.
- Don't make chat the only way to finish a task the product already supports.
- Don't add a launcher for every question. The chat panel plus a few scoped entries is enough.
- Don't send a prompt for the user from a launcher, especially one that could change
  something.
- Don't send selected content or page context without showing it in the composer.
- Don't auto-open or auto-expand the panel to deliver a message.
- Don't use first-person AI voice in launcher text or welcome copy.
- Don't ask for or collect secrets from an entry point.
- Don't use a primary button for an AI entry on a page whose primary action is something else.

## Accessibility

- Give the "Expand chat" control on the collapsed rail an accessible name and a tooltip.
- Make every entry point keyboard-reachable in a logical order: inline entries, chips, context
  tag and its remove button.
- Move focus into the chat input when an entry point opens the panel, and return it to the
  control that opened it when the panel closes.
- Name the remove button on every context tag, for example "Remove All pipelines".
- Announce a welcome message politely without moving focus away from the page.
- Never rely on the glow or colour alone to show that an entry is AI, active or selected. Use the
  icon and text too. For reduced motion, replace the glow pulse with a static border colour.
- Give each quick-action chip a clear text label. An icon alone is not enough.

## Known gaps

- The suggestion card greets the user without a name until one is supplied.
- **Scoped launch is not built.** The inline AI entry does not exist yet. The intended behaviour
  is to prefill the composer, always add the context tag and let the user press send. What is
  prefilled depends on what the entry passes to the chat.
- **No header toggle.** The chat is always visible. An earlier on/off toggle no longer exists, so
  do not build one.
- **No keyboard shortcuts.** Keys to focus the chat input, stop generation or collapse the panel
  are not decided, and the app has few shortcuts elsewhere.
- **No "More options".** Quick actions stop at three. A "More options" entry is planned for
  future use cases.
- Loading: show a [Skeleton](../../skeleton/SKILL.md) in the page area, not in the panel. The
  panel shows its own loader.
- Empty: the welcome screen is the empty state.

Inherits everything in [rules.md](../../rules.md).
