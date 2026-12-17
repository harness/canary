import { useState, type FC, type ReactNode } from "react";
import {
  Accordion,
  Pagination,
  StatusBadge,
  Text,
} from "@harnessio/ui/components";

// Hand-maintained change log entries. To add a new entry, prepend an object to
// this array: give it a unique `value`, the `date`, `status` (+ `statusTheme`),
// and `title` shown in the collapsed header, and the `body` revealed when the
// item is expanded.
interface ChangelogEntry {
  value: string;
  // Package the entry belongs to. Defaults to @harnessio/ui.
  pkg?: string;
  // First published @harnessio/ui version that includes the change.
  version: string;
  date: string;
  status: string;
  // Intent color for the status chip: "info" for upcoming/planned work,
  // "warning" for in-progress, "success" once shipped.
  statusTheme: "info" | "warning" | "success";
  title: string;
  body: ReactNode;
}

// Inline code chip — mirrors the markdown `code` styling used elsewhere on the
// site, since island content sits outside Starlight's `.content` prose styles.
const Code: FC<{ children: ReactNode }> = ({ children }) => (
  <code className="font-body-code bg-cn-2 rounded-cn-1 px-cn-3xs py-[0.1em] text-[0.9em]">
    {children}
  </code>
);

const ENTRIES: ChangelogEntry[] = [
  {
    value: "heading-default-removal",
    version: "1.22.0",
    date: "December 17, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "heading-default typography variant removed",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          The deprecated <Code>heading-default</Code> variant is removed from{" "}
          <Code>Text</Code>, along with the <Code>font-heading-default</Code>{" "}
          utility. It had no remaining usages in platformUI. Use{" "}
          <Code>heading-subsection</Code> instead.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          The typography foundations and the Text, Skeleton and Shimmer docs are
          updated to match.
        </Text>
      </>
    ),
  },
  {
    value: "hds-678",
    version: "1.20.0",
    date: "December 14, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Dimmer theme removed (HDS-678)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          The Dimmer (low contrast) theme and its protanopia, deuteranopia and
          tritanopia variants are removed, for both light and dark. This
          includes the theme CSS, the{" "}
          <Code>@harnessio/core-design-system/themes/*-dimmer*</Code> exports,
          the <Code>ContrastType.Low</Code> option and the <Code>*-low</Code>{" "}
          selectors.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          Users with a saved Dimmer theme are migrated to the matching standard
          theme automatically. The theme docs are updated to match.
        </Text>
      </>
    ),
  },
  {
    value: "hds-688",
    version: "1.19.0",
    date: "December 14, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Progress red, green, yellow and lime colors fixed (HDS-688)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{'<Progress color="red" />'}</Code>, <Code>"green"</Code> and{" "}
          <Code>"yellow"</Code> rendered the default blue bar. The component
          applied the <Code>-danger</Code>, <Code>-success</Code> and{" "}
          <Code>-warning</Code> classes, but the generated CSS only defined{" "}
          <Code>-red</Code>, <Code>-green</Code> and <Code>-yellow</Code>. The
          generated selectors now match the classes the component applies.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>"lime"</Code> rendered no color because the design tokens had no
          lime color set. A <Code>set/lime</Code> group (primary, secondary and
          outline) is now defined in every light, dark, high-contrast and
          color-blind mode, which also fixes the lime <Code>Tag</Code> variant.
          No props, types or exports changed.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4439",
    version: "1.21.0",
    date: "December 16, 2026",
    status: "Migrating",
    statusTheme: "warning",
    title: "Text level 4 retired in favor of text level 3 (UUI-4439)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>foreground-4</Code> / <Code>text-cn-4</Code> is no longer used
          anywhere in the design system. Disabled states are expressed with the
          60% disabled opacity rather than a dedicated text color, so the extra
          gray level was redundant.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          Every <Code>text-cn-4</Code> and <Code>foreground-4</Code> usage, plus
          the <Code>--cn-text-4</Code> placeholder, drawer and breadcrumb
          styles, now uses <Code>text-3</Code> (<Code>foreground-3</Code>), and{" "}
          <Code>text-cn-disabled</Code> now resolves to <Code>text-3</Code>.
          Visual change: disabled placeholders now share the enabled placeholder
          color, with opacity alone marking them disabled.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>foreground-4</Code> remains in the <Code>Text</Code> and{" "}
          <Code>Shimmer</Code> types so existing code still compiles, but it is
          deprecated and an ESLint rule now errors on{" "}
          <Code>{'color="foreground-4"'}</Code>. Migrate to{" "}
          <Code>foreground-3</Code>; the option will be removed in a later
          release.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          Docs and foundations no longer list text level 4.
        </Text>
      </>
    ),
  },
  {
    value: "hds-672",
    version: "1.13.0",
    date: "December 8, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Drawer header and footer UI upgrades (HDS-672)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>Drawer.HeaderV2</Code> is now the recommended structured header.
          It gains a <Code>tagline</Code> that sits flush left above the icon
          and title, and a left-aligned <Code>description</Code> beneath the
          title row. Header icon and logo sizing and alignment are refined.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>Drawer.Footer</Code> accepts <Code>primaryButton</Code>,{" "}
          <Code>secondaryButton</Code> and a new <Code>tertiaryButton</Code>:
          two actions on the right and one on the left.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          No props, types or exports were removed. Visual changes: header icon
          and logo sizes, the legacy header tagline layout, the legacy header
          description (now 4px below the title row instead of 16px) and the
          dual-pane rail title size. The unused{" "}
          <Code>.cn-drawer-header-icon-color</Code> class is removed.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          Docs: new HeaderV2 and Footer pages with interactive playgrounds, the
          Drawer Overview split into Overview / Usage / Properties tabs, and a
          Dual Pane page built on HeaderV2 and Stepper.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4715",
    version: "1.12.1",
    date: "December 8, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Toast text can be selected and copied (UUI-4715)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Text in a toast can now be selected and copied. Pointer-down on the
          title and description no longer starts the swipe-to-dismiss gesture,
          and the <Code>{"user-select: none"}</Code> rule is removed.
        </Text>
      </>
    ),
  },
  {
    value: "hds-637",
    version: "1.12.0",
    date: "December 7, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New nx logo (HDS-637)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>{"nx"}</Code> logo and symbol. Use it with{" "}
          <Code>{'<LogoV2 name="nx" />'}</Code>.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4474-alerts",
    version: "1.11.0",
    date: "November 26, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Alert item selected state (UUI-4474)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"AlertItem"}</Code> has a new <Code>{"selected"}</Code> prop.
          The brand-tinted background now marks the selected item instead of
          every unread item; unread items keep their unread indicator without
          the tint.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4648",
    version: "1.10.0",
    date: "November 25, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New impersonate icon (UUI-4648)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>impersonate</Code> icon to the icon set. Use it with{" "}
          <Code>{'<IconV2 name="impersonate" />'}</Code>.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4567",
    version: "1.9.1",
    date: "November 25, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Table active row outline and last-row corner radius (UUI-4567)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Fixed the active row outline in <Code>{"Table"}</Code> and the corner
          radius on the last row.
        </Text>
      </>
    ),
  },
  {
    value: "ah-5683",
    version: "1.9.0",
    date: "November 23, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "FileUpload maximum size is configurable (AH-5683)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"FileUpload"}</Code> accepts <Code>{"maxSizeBytes"}</Code>{" "}
          (default 50 MiB). The "Up to …" hint and the selected file size now
          use a shared <Code>{"formatBytes"}</Code> helper, exported from the
          utils.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4111",
    version: "1.8.1",
    date: "November 19, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "DataTable row separators with sticky header (UUI-4111)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Restored the body row separators in <Code>{"DataTable"}</Code> when
          the header is sticky.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4558",
    version: "1.8.0",
    date: "November 18, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New code-coverage, team and integration icons (UUI-4558)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>{"code-coverage"}</Code>, <Code>{"team"}</Code> and{" "}
          <Code>{"integration"}</Code> icons. Use them with{" "}
          <Code>{'<IconV2 name="team" />'}</Code>.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4545-nested",
    pkg: "@harnessio/pipeline-graph",
    version: "1.12.0",
    date: "November 18, 2026",
    status: "Shipped",
    statusTheme: "success",
    title:
      "Pipeline graph fixes: nested preview animation and lines (UUI-4545)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Aligned the nested preview animation with the main graph, and fixed
          connector lines and the container animation for parallel and serial
          groups.
        </Text>
      </>
    ),
  },
  {
    value: "ccm-38539",
    version: "1.7.1",
    date: "November 17, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New Cosmos logo (CCM-38539)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>{"cosmos"}</Code> logo and symbol. Use it with{" "}
          <Code>{'<LogoV2 name="cosmos" />'}</Code>.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4453",
    version: "1.7.0",
    date: "November 14, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Breadcrumb collapse and navigation improvements (UUI-4453)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"Breadcrumb"}</Code> has a new <Code>{"expandInline"}</Code>{" "}
          option: the collapsed ellipsis expands the hidden path inline and
          collapses again when the path changes.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          The ellipsis tooltip and aria label are now opt-in through{" "}
          <Code>{"showTooltip"}</Code>, and the root interactive item has a{" "}
          <Code>{"plain"}</Code> variant. Default rendering is unchanged.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4548",
    version: "1.6.13",
    date: "November 13, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New hardened-images and change icons (UUI-4548)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>{"hardened-images"}</Code>,{" "}
          <Code>{"hardened-images-solid"}</Code> and <Code>{"change"}</Code>{" "}
          icons.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4545",
    pkg: "@harnessio/pipeline-graph",
    version: "1.11.0",
    date: "November 13, 2026",
    status: "Shipped",
    statusTheme: "success",
    title:
      "Pipeline graph: lines visible, expand animation on request (UUI-4545)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Connector lines are now always visible, and the expand animation only
          plays when explicitly requested.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4530",
    version: "1.6.11",
    date: "November 12, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New bell-custom icon (UUI-4530)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>{"bell-custom"}</Code> icon.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4247",
    version: "1.6.10",
    date: "November 6, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Component playgrounds and new component docs (UUI-4247)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Component pages now include an interactive playground with compact
          prop controls, and the Overview / Usage / Properties page tabs.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          New docs: <Code>Gauge</Code> and <Code>Meter</Code> (Data Viz),{" "}
          <Code>SearchableDropdown</Code> (Search Input),{" "}
          <Code>MentionTextarea</Code> (Textarea), <Code>HighlightText</Code>{" "}
          (Text), <Code>WaterfallProgress</Code> (Progress), plus Stepped Flow,
          Steppers and PLG.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4528",
    version: "1.6.10",
    date: "November 11, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Tooltip icon no longer submits forms (UUI-4528)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"IconWithTooltip"}</Code> renders a non-submit button, so
          placing it inside a form no longer submits the form on click.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4513",
    version: "1.6.9",
    date: "November 11, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New empty-state illustrations (UUI-4513)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>{"no-data-collapsed-items"}</Code>,{" "}
          <Code>{"no-data-dashboard"}</Code>, <Code>{"no-data-database"}</Code>,{" "}
          <Code>{"no-data-download"}</Code> and <Code>{"no-data-filter"}</Code>{" "}
          illustrations.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4493",
    version: "1.6.8",
    date: "November 10, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New LoadingBar component (UUI-4493)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added <Code>{"LoadingBar"}</Code>, a top-of-page progress bar, with a{" "}
          <Code>{"useLoadingBar"}</Code> hook and controller for starting and
          finishing it.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4462",
    version: "1.6.7",
    date: "November 9, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "StatsPanel text hierarchy (UUI-4462)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Corrected the <Code>{"StatsPanel"}</Code> label and value text
          hierarchy: labels use the primary text color and values use the
          tertiary text color.
        </Text>
      </>
    ),
  },
  {
    value: "uui-2740",
    version: "1.6.6",
    date: "November 9, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Async filter search resets on close (UUI-2740)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          The search text in an async filter field is cleared when the field
          closes, so reopening starts from a fresh list.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4476",
    pkg: "@harnessio/yaml-editor",
    version: "0.27.0",
    date: "November 6, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "YAML editor inline actions: shouldShow guard (UUI-4476)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Inline actions accept an optional <Code>{"shouldShow"}</Code> callback
          so an action can be hidden per code lens.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4474-toast",
    version: "1.6.4",
    date: "November 6, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Toast de-duplication (UUI-4474)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Toasts get an <Code>{"id"}</Code>, so the same toast is no longer
          published more than once.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4432",
    version: "1.6.2",
    date: "November 4, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New registry-apm logo (UUI-4432)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>{"registry-apm"}</Code> logo and symbol and the{" "}
          <Code>{"azure-vm-scale-set"}</Code> logo, and synced the logos with
          Figma.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4430",
    version: "1.6.2",
    date: "November 4, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Horizontal Stepper orientation (UUI-4430)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"Stepper"}</Code> supports a horizontal orientation, laid out
          on a grid so connectors do not overshoot.
        </Text>
      </>
    ),
  },
  {
    value: "bold-code-variants",
    version: "1.6.1",
    date: "November 2, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Bold code typography variants",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added <Code>body-code-strong</Code> and{" "}
          <Code>caption-code-strong</Code>: bold (mono <Code>700</Code>)
          counterparts of <Code>body-code</Code> and <Code>caption-code</Code>,
          with the same size and line-height.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          Available as <Code>{'<Text variant="body-code-strong" />'}</Code> /{" "}
          <Code>{'<Text variant="caption-code-strong" />'}</Code> and the{" "}
          <Code>.font-body-code-strong</Code> /{" "}
          <Code>.font-caption-code-strong</Code> utilities, backed by the new{" "}
          <Code>--cn-body-code-strong</Code> and{" "}
          <Code>--cn-caption-code-strong</Code> tokens.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          Use them in place of raw bold weights on monospaced text.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4416",
    version: "1.6.0",
    date: "November 2, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Font weight buckets renamed and retired (UUI-4416)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          The <Code>heading</Code> weight bucket is now{" "}
          <strong>
            <Code>500</Code>
          </strong>{" "}
          (optical 500, “Medium”), so every bucket name matches the weight it
          renders. <strong>Breaking:</strong>{" "}
          <Code>--cn-font-weight-default-normal-heading</Code> is now{" "}
          <Code>--cn-font-weight-default-normal-500</Code>.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          The unused <Code>600</Code> bucket (optical 530) and the deprecated{" "}
          <Code>500</Code> bucket (optical 440) are removed;{" "}
          <Code>--cn-font-weight-default-normal-600</Code> no longer exists.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          The light and bold weights are removed as well: the <Code>300</Code>{" "}
          and <Code>700</Code> buckets (and mono <Code>300</Code>), the{" "}
          <Code>body-light</Code> and <Code>caption-light</Code> typography
          variants (<Code>{"<Text>"}</Code> variants, <Code>.font-*</Code>{" "}
          utilities, and their lint rule), while mono <Code>700</Code> (Bold)
          stays.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          Use <Code>body-normal</Code> / <Code>caption-normal</Code> instead of
          the light variants. Other <Code>.font-*</Code> utilities and{" "}
          <Code>{"<Text>"}</Code> variants are unaffected.
        </Text>
      </>
    ),
  },
  {
    value: "code-6683",
    version: "1.5.9",
    date: "October 29, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Dropdown header and footer no longer collapse (CODE-6683)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          The <Code>{"DropdownMenu"}</Code> header and footer keep their height
          when the menu height is capped.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4361",
    version: "1.5.8",
    date: "October 28, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Stepper: last accordion stays open (UUI-4361)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          The last stepper accordion stays open, a completed step is unmuted
          when selected, and deselecting collapses it.
        </Text>
      </>
    ),
  },
  {
    value: "aiplat-2040",
    version: "1.5.7",
    date: "October 27, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "PromptInput voice dictation control (AIPLAT-2040)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added <Code>{"PromptInputSpeech"}</Code>, a microphone button with a{" "}
          <Code>{"listening"}</Code> state and pulsing ring, for voice dictation
          in <Code>{"PromptInput"}</Code>.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4286",
    version: "1.5.6",
    date: "October 23, 2026",
    status: "In Progress",
    statusTheme: "warning",
    title: "Semibold weights migrated to the heading weight",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Every typographic style that previously rendered{" "}
          <strong>Semibold (optical 530)</strong> now renders at the{" "}
          <strong>
            <Code>heading</Code> weight (optical 500, “Medium”)
          </strong>{" "}
          — lighter and more balanced while keeping clear hierarchy over body
          text. This covers the <Code>-strong</Code> body and caption styles (
          <Code>body-strong</Code>, <Code>body-single-line-strong</Code>,{" "}
          <Code>caption-strong</Code>), <Code>micro-normal</Code>, small links,
          dialog titles, emphasized and heading markdown, chart values, and the
          Avatar, Stepper, Drawer, and Sheet titles. Nothing needs to change in
          consuming code — the <Code>.font-*</Code> utilities and{" "}
          <Code>{"<Text>"}</Code> variants resolve to the new weight
          automatically.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          The <Code>600</Code> bucket (optical <Code>530</Code>) is{" "}
          <strong>no longer used</strong> anywhere in the library. It remains
          defined for backwards-compatibility, and a follow-up will retire it —
          along with the other deprecated weight buckets — once remaining direct
          consumers migrate.
        </Text>
      </>
    ),
  },
  {
    value: "uui-3244",
    version: "1.5.4",
    date: "October 25, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "DateRangeV2 modes and stored range (UUI-3244)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"DateRangeV2"}</Code> modes are aligned, the selected range is
          stored, and fixed ranges resolve as civil datetimes. The trigger
          tooltip shows the exact range, seconds are shown, and Apply and Clear
          close the panel.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          Older short preset ids and legacy queries are still read.{" "}
          <Code>{"@harnessio/filters"}</Code> was updated to match (1.1.0).
        </Text>
      </>
    ),
  },
  {
    value: "uui-3244-accordion",
    version: "1.5.4",
    date: "October 25, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Accordion card text selection (UUI-3244)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Fixed text selection in the card variant of <Code>{"Accordion"}</Code>
          .
        </Text>
      </>
    ),
  },
  {
    value: "uui-4227",
    version: "1.5.4",
    date: "October 23, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Single Pane Stepper v2 (UUI-4227)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the Single Pane Stepper v2 docs demo and layout styles, and
          fixed a silent step repeating the previous answer.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4318",
    version: "1.5.3",
    date: "October 23, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "New microphone icon (UUI-4318)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Added the <Code>{"microphone"}</Code> icon. The path geometry was
          corrected in 1.5.5.
        </Text>
      </>
    ),
  },
  {
    value: "code-6521",
    version: "1.5.2",
    date: "October 23, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "MarkdownViewer accepts rehype plugins (CODE-6521)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"MarkdownViewer"}</Code> accepts rehype plugins. Plugins can
          declare the class names they need, which are allowed through
          sanitization.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4051-4313",
    version: "1.5.1",
    date: "October 23, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "FormCaption wrapping and Skeleton height (UUI-4051, UUI-4313)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"FormCaption"}</Code> wraps long unbroken text.{" "}
          <Code>{"Skeleton"}</Code> no longer sets its height with a pseudo
          element, and the typography variant has a proper height.
        </Text>
      </>
    ),
  },
  {
    value: "ccm-37565",
    version: "1.5.0",
    date: "October 22, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Table row redirection fixes (CCM-37565)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Clickable <Code>{"Table"}</Code> cells render one tab stop per row.
          Link cells keep cmd-click and open-in-new-tab, and nested links,
          buttons and inputs keep their own click.
        </Text>
      </>
    ),
  },
  {
    value: "aiplat-1971",
    version: "1.4.2",
    date: "October 21, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "PromptInput ignores IME Enter (AIPLAT-1971)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Pressing Enter to confirm an IME composition no longer sends the chat
          message.
        </Text>
      </>
    ),
  },
  {
    value: "uui-3975",
    version: "1.4.1",
    date: "October 21, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "ViewOnly hides empty title (UUI-3975)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"ViewOnly"}</Code> no longer renders the empty heading when no{" "}
          <Code>{"title"}</Code> is given.
        </Text>
      </>
    ),
  },
  {
    value: "uui-4224",
    version: "1.4.1",
    date: "October 20, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Completed-step accordion subtitle (UUI-4224)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          Flow stepper steps can set a one-line summary with{" "}
          <Code>{"setSummary()"}</Code>, shown as the accordion subtitle once
          the step is completed or skipped.
        </Text>
      </>
    ),
  },
  {
    value: "uui-3467",
    version: "1.4.0",
    date: "October 7, 2026",
    status: "In Progress",
    statusTheme: "warning",
    title: "Typography weight normalization",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          The typography scale has been normalized to two optical weights:{" "}
          <strong>Regular (400)</strong> and{" "}
          <strong>Semibold (600, which renders at optical 530)</strong> for
          Inter, while JetBrains Mono keeps <strong>Regular</strong> and{" "}
          <strong>Bold</strong>. The in-between weights are no longer part of
          the recommended scale, and every <Code>.font-*</Code> utility and{" "}
          <Code>{"<Text>"}</Code> variant now resolves to one of these
          normalized weights.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          The previous <strong>light (300)</strong>,{" "}
          <strong>medium (500)</strong>, and <strong>bold (700)</strong> weights
          have <strong>not been removed</strong> — they are retained for
          backwards-compatibility and are now marked <strong>deprecated</strong>{" "}
          across every layer of the system: the <Code>caption-light</Code> Text
          variant, the <Code>.font-body-light</Code> and{" "}
          <Code>.font-caption-light</Code> utilities, the{" "}
          <Code>body.light</Code> and <Code>caption.light</Code> composite
          tokens, and the underlying weight primitives (Inter{" "}
          <Code>300 / 500 / 700</Code>, JetBrains Mono <Code>300 / 500</Code>).
          Existing usage keeps working and the deprecated specimens remain on
          the <a href="/foundations/typography/">Typography foundations</a> page
          for reference, but new adoption is blocked by an ESLint rule — migrate
          to the <Code>-normal</Code> / <Code>-strong</Code> siblings instead.
        </Text>
        <Text as="p" variant="body-normal" color="foreground-1">
          <strong>
            Timeline — started October 7, 2026 · due October 30, 2026.
          </strong>{" "}
          Teams should complete migration off the deprecated weights to the{" "}
          <Code>-normal</Code> / <Code>-strong</Code> siblings before this date.
        </Text>
      </>
    ),
  },
  {
    value: "uui-3297",
    version: "1.4.0",
    date: "October 20, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Search input minimum width (UUI-3297)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"SearchInput"}</Code> has a minimum width so it no longer
          shrinks to a sliver in tight layouts.
        </Text>
      </>
    ),
  },
  {
    value: "uui-1140",
    version: "1.4.0",
    date: "October 19, 2026",
    status: "Shipped",
    statusTheme: "success",
    title: "Drawer header accessibility title and description (UUI-1140)",
    body: (
      <>
        <Text as="p" variant="body-normal" color="foreground-1">
          <Code>{"Drawer.Header"}</Code> and <Code>{"Drawer.HeaderV2"}</Code>{" "}
          now expose an accessible title and description to assistive
          technology.
        </Text>
      </>
    ),
  },
];

const PAGE_SIZE = 10;

// Newest first by date; entries on the same day keep the order written above.
const SORTED_ENTRIES = [...ENTRIES].sort(
  (a, b) => Date.parse(b.date) - Date.parse(a.date),
);

const ChangelogAccordions: FC = () => {
  const [page, setPage] = useState(1);
  const visible = SORTED_ENTRIES.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  return (
    <div className="not-content">
      <Accordion.Root type="multiple" size="md" key={page}>
        {visible.map((entry) => (
          <Accordion.Item key={entry.value} value={entry.value}>
            <Accordion.Trigger>
              <span className="flex flex-col gap-cn-3xs text-left">
                <span className="flex items-center gap-cn-sm">
                  <Text variant="caption-normal" color="foreground-3">
                    {entry.date}
                  </Text>
                  <Text variant="caption-code" color="foreground-3">
                    {entry.pkg ?? "@harnessio/ui"} v{entry.version}
                  </Text>
                  <StatusBadge
                    variant="outline"
                    theme={entry.statusTheme}
                    size="sm"
                  >
                    {entry.status}
                  </StatusBadge>
                </span>
                <Text variant="heading-base" color="foreground-1">
                  {entry.title}
                </Text>
              </span>
            </Accordion.Trigger>
            <Accordion.Content>
              <div className="flex flex-col gap-cn-md pt-cn-xs">
                {entry.body}
              </div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <Pagination
        totalItems={SORTED_ENTRIES.length}
        pageSize={PAGE_SIZE}
        currentPage={page}
        goToPage={(next) => {
          setPage(next);
          window.scrollTo({ top: 0 });
        }}
      />
    </div>
  );
};

export default ChangelogAccordions;
