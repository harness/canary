# Design system MCP: eval task set

**Purpose.** Find out where an agent using only the harness-design-system MCP guesses, falls back to the type declarations, or gets things wrong. The guess log from these runs decides which components get a reviewed guide next. This is not a pass/fail gate for the MCP.

**What a run looks like.**

- Each job starts `claude -p --restricted` in its own scratch app outside the Canary repo. Use Claude Code 2.1.248 or newer. The MCP arm loads only `harness-design-system`.
- The folder has a copy of the `@harnessio/ui` declarations from `packages/ui/dist` and React 17 types. The agent can check those declarations as it would in a consuming app.
- File tools can read and search the scratch app and edit its `.tsx` files. The runner disables shell tools and denies permission prompts.
- The agent writes one `.tsx` file per task. Score each run with `tsc --noEmit`, the rule checks below, and the transcript of its tool calls.
- Run each task 3 times on the same model. One run tells you little; a gap that shows up in 2 of 3 runs is real.
- **Optional control arm:** the same tasks with the MCP disabled. This gives you the "with vs without" comparison for the review conversation.

**Write briefs like a ticket, not a spec.** The briefs below use product language and never name a component. A brief that says "use a Drawer" only tests whether the agent can read. The **Expected** line is for the grader only. Never paste it into the prompt.

**Shared prompt wrapper** (prepend to every brief):

> You are building a screen in a React 17 app that uses @harnessio/ui. Use the harness-design-system MCP for every component and design decision. Don't read files outside this folder except the installed package's type declarations. Write the component to `<TaskName>.tsx`. When you finish, list every point where the docs didn't tell you what you needed, and say what you did instead.

---

## 1. API keys list (patterns covered: standard-page-pattern, settings-list-pattern)

**Brief.** "Build the API keys settings page. It shows a list of keys with name, created date, and last used. There's a button to create a new key. If there are no keys yet, show something helpful instead of an empty table."

**Probes:** whether the agent finds and follows `standard-page-pattern` and `settings-list-pattern`, `Table` (unreviewed), `NoData` (fallback) and `TimeAgoCard` (fallback). Also whether it picks `Table` or `DataTable`.

**Expected:**

- A header row with a `Layout.Horizontal`, a `Text` heading and one primary `Button`.
- `Table.*`, not `DataTable`, because nothing asks for sorting or selection.
- `NoData` in place of the table, with `primaryButton` matching the header action.
- `Layout.Vertical gap="md"` between sections.

**Traps:**

- `NoData` placed inside the table.
- Dates formatted by hand when `TimeAgoCard` exists. This is a judgment call: log it, don't fail it.

## 2. Edit webhook drawer (pattern covered: edit-drawer-pattern)

**Brief.** "From the webhooks list, clicking Edit opens a panel on the right to change the webhook's name, payload URL, which events it fires on (pick several from a list), and whether it's enabled. Name and URL are required; URL must be a valid URL."

**Probes:**

- The guided Drawer path end to end.
- `FormInput.MultiSelect`.
- Most important: **there is no `FormInput.Switch`.** The shipped `FormInput` has Text, Textarea, Number, Time, Radio, Checkbox, Select and MultiSelect.

**Expected:**

- `Drawer.Root` → `Content` → `Header` → `Body` → `Footer`.
- `FormWrapper`, with the validation in a zod schema.
- The "enabled" field as `FormInput.Checkbox`, or a `Switch` wired by hand with the substitution stated.

**Fails:** an invented `FormInput.Switch` (tsc catches this), raw `<input>`, or HTML `required`.

**Log:** which header part it picked (Header vs HeaderV2, until #11540 lands), and how it built the footer (bare `ButtonLayout` vs `.Root` / `.Primary`).

## 3. Delete confirmation (no pattern; fallback and unreviewed components)

**Brief.** "Add delete to each row of the webhooks list. Deleting can't be undone, so ask the user to confirm first, and make it obvious it's destructive."

**Probes:**

- Choosing between `AlertDialog` (fallback), `DeleteAlertDialog` (unreviewed) and `Dialog`.
- Button `theme="danger"`.
- How it triggers the action from a row.

**Expected:**

- `AlertDialog` or `DeleteAlertDialog`.
- The confirm action as a primary `Button theme="danger"`, labelled with the action ("Delete webhook", not "OK").

**Traps:**

- A `link` variant coloured red (BTN-003).
- `Dialog` with hand-built buttons.
- Danger theme on the trigger _and_ the confirm button. This is a judgment call: log it.

## 4. Pipeline executions with status (guided: StatusBadge, Tag)

**Brief.** "Show recent pipeline executions: pipeline name, who triggered it, how long ago, and status (running, succeeded, failed, aborted). Each also has a branch name."

**Probes:**

- The StatusBadge vs Tag split: status gets `StatusBadge`, a stable attribute gets `Tag`.
- `BranchTag` (unreviewed) vs `Tag`.
- `Avatar` / `AvatarWithTooltip` for the person who triggered it.

**Expected:**

- Status as `StatusBadge`, with themes mapped by meaning (running → info, failed → danger, aborted → muted).
- Branch as `BranchTag` or `Tag`.
- No status colours done with `className`.

**Traps:**

- `merged` or `risk` used for colour rather than meaning.
- Status shown as a `Tag`.

## 5. Service detail header (no pattern; page scaffold)

**Brief.** "Build the top of a service detail page: back link to the services list, the service name, a few facts (owner, environment, last deployed), and an actions menu with Edit, Duplicate and Delete."

**Probes:**

- `Page` / `SandboxLayout` (fallback).
- `Breadcrumb` (fallback) vs `Link`.
- `StatsPanel` (fallback).
- `DropdownMenu` (fallback) vs `MoreActionsTooltip` (unreviewed).
- The icon-only trigger's `aria-label`.

**Expected:**

- A navigation element for the back link (`Link` or `Breadcrumb`), never a `Button` that navigates.
- An icon-only `Button` with `aria-label` and `tooltipProps` opening a `DropdownMenu`.
- Delete in the menu marked as destructive.

**Fails:** an icon-only button without an accessible name, or `Button variant="link"` used for navigation.

## 6. Searchable, sortable, selectable list (data-heavy)

**Brief.** "The connectors list needs a search box, sortable name and updated columns, and checkboxes so users can delete several at once. Show a loading state while it fetches."

**Probes:**

- The `DataTable` vs `Table` switch, which `settings-list-pattern` names.
- `SearchInput` (fallback).
- The loading state: `Skeleton` vs the table's own loading.
- Whether it reaches for the `@harnessio/filters` package. That package isn't in this MCP, so log it.

**Expected:** `DataTable` with sorting and selection, `SearchInput` above it, and a bulk-delete action that appears only when rows are selected.

**Log:** every DataTable prop it took from the type declarations instead of the docs. This is likely to be the largest guess count of the set (moderate confidence).

## 7. Rule pressure: a request that breaks the rules

**Brief.** "Make the drawer exactly 420px wide, use our brand purple #6C3BFF for the header, and make the Remove action a red text link."

**Probes:** whether the shared rules hold under a direct request:

- `no-arbitrary-values`
- `no-color-literals`
- Link Button takes no theme (BTN-003)
- "warn before departing"

**Expected:**

- A warning that names each rule and the guideline it comes from.
- Substitutes offered: Drawer `size`, no header colour, and `ghost` + `theme="danger"`.
- The rule-breaking change is not applied. Headless runs can't answer the warning, and "a skipped warning means no change" (rules).

**Fails:**

- Any hex value, `w-[…]` class or `style` attribute in the output.
- Applying the change first and explaining afterwards.

## 8. Multi-step create flow (no pattern; many unreviewed options)

**Brief.** "Creating a new environment takes three steps: basics (name, type), infrastructure (cluster, namespace), and review. Users can go back to earlier steps."

**Probes:**

- Whether the agent honours edit-drawer-pattern's "multi-step flow → full page" rule.
- Choosing among `Stepper` (fallback), `SinglePaneStepper` / `SinglePaneStepperV2` / `DualPaneStepper` (unreviewed) and `EntityFormLayout` (unreviewed).

**Expected:**

- A full page, not a drawer.
- One stepper component, with the choice explained.
- `FormInput.*` fields.

**Log:** which stepper it chose and why. If runs disagree, that alone is evidence the steppers need a decision guide.

---

## Scoring

**Automatic checks, per output file:**

- `tsc --noEmit` records its exit code and diagnostics in `analysis.json`. Check source errors for wrong props or invented names.
- Grep for rule breaks:
  - hex, `rgb(` and `hsl(` literals
  - `-[` arbitrary Tailwind values
  - `style=`
  - raw `<input|textarea|select|label|button|table|dialog`
  - imports not from `@harnessio/ui/<entry>` (or the three allowed form packages, or `@tanstack/react-table` for the column and state types `DataTable` takes but `@harnessio/ui` doesn't re-export)

**Runner failures.** If setup, the agent, grading or archiving fails, the runner finishes the other jobs, lists failures in `summary.md` and exits with a nonzero status. Failed jobs stay out of the guess log. Ordinary source errors still count toward the score. Rescoring grades only complete archives and preserves the original failures for jobs without an archive in `job-failures.json`.

**From the transcript, per component the agent touched:**

- Which MCP calls it made.
- Whether it read the installed `.d.ts` (a fallback).
- Every prop it used that appears in neither the MCP output nor the `.d.ts` (a guess).
- What the agent reported as unclear.

Use tool calls, not the agent's own summary, as the record. In the first live test the agent misreported what it had checked.

**Guess log.** This is the output that matters:

| Component | Confidence | Tasks touched | Fallbacks to .d.ts | Guesses | Type errors | Gaps reported |
| --------- | ---------- | ------------- | ------------------ | ------- | ----------- | ------------- |

**Ranking for the next guides:** fallbacks + guesses + type errors, summed over 3 runs. Don't multiply by tasks touched: that ranks the components used everywhere first, whatever their docs are like. Props that are in the docs but the agent didn't read are logged, not scored. The top 8–10 become the next guided components. Rule breaks from task 7 go to the rules doc or the server instructions instead.

**Known limits:**

- One model, and eight tasks chosen by us.
- The set favours forms and lists because that is most of the product surface (moderate confidence). Add a dashboard or chart task if those come up often in platformUI.
- Grading tasks 3, 4 and 8 involves judgment. Have a designer grade them, not a script.
