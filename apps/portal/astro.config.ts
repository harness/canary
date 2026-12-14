import starlight from "@astrojs/starlight";
import tailwind from "@astrojs/tailwind";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

// if static building, mock `document` to prevent a bug triggered by a 3rd party dependency
if (!("document" in globalThis)) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  globalThis.document = {
    createElement: () => ({
      appendChild: () => ({}), // used by drawer > vaul
    }),
    getElementsByTagName: () => [], // used by drawer > vaul
    createTextNode: () => ({}), // used by drawer > vaul
    head: {
      appendChild: () => ({}), // used by drawer > vaul
    },
  } as any;

  globalThis.window = {} as any; // used by drawer > vaul
}

// https://astro.build/config
export default defineConfig({
  vite: {
    // logs only errors and warnings
    logLevel: "warn",
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  integrations: [
    starlight({
      title: "Harness Design System",
      logo: {
        alt: "Harness Design System",
        replacesTitle: true,
        light: "./src/assets/harness-design-system-logo-light.svg",
        dark: "./src/assets/harness-design-system-logo.svg",
      },
      favicon: "./src/assets/favicon.png",
      social: [
        {
          label: "github",
          href: "https://github.com/harness/canary",
          icon: "github",
        },
      ],
      sidebar: [
        {
          label: "Getting Started",
          collapsed: false,
          items: [
            {
              slug: "design-system/principles",
              label: "Principles",
              attrs: { "data-icon": "light-bulb-on" },
            },
            {
              slug: "design-system/architecture-overview",
              label: "Architecture Overview",
              attrs: { "data-icon": "delegates" },
            },
            {
              slug: "design-system/color-system",
              label: "Color System",
              attrs: { "data-icon": "sparks" },
            },
            {
              slug: "design-system/theming",
              label: "Theming & Build",
              attrs: { "data-icon": "theme" },
            },
            {
              slug: "design-system/usage",
              label: "Setup Guide",
              attrs: { "data-icon": "docs" },
            },
          ],
        },
        {
          label: "Change Log",
          collapsed: false,
          items: [
            {
              slug: "changelog",
              label: "Change log",
              attrs: { "data-icon": "clipboard-check" },
            },
          ],
        },
        {
          label: "Foundations",
          items: [
            {
              slug: "foundations/colors",
              label: "Color Primitives",
              attrs: { "data-icon": "palette" },
            },
            {
              slug: "foundations/typography",
              label: "Typography",
              attrs: { "data-icon": "text-size" },
            },
            {
              slug: "foundations/spacings",
              label: "Spacings",
              attrs: { "data-icon": "arrow-long-right" },
            },
            {
              slug: "foundations/layout",
              label: "Layout",
              attrs: { "data-icon": "view-grid" },
            },
            {
              slug: "foundations/icons",
              label: "Icons",
              attrs: { "data-icon": "sparks" },
            },
            {
              slug: "foundations/illustrations",
              label: "Illustrations",
              attrs: { "data-icon": "attachment-image" },
            },
            {
              slug: "foundations/shadows",
              label: "Shadows",
              attrs: { "data-icon": "half-moon" },
            },
            {
              slug: "foundations/logos",
              label: "Logos",
              attrs: { "data-icon": "star" },
            },
            {
              slug: "foundations/variables",
              label: "Styles & Classes",
              attrs: { "data-icon": "variables" },
            },
          ],
        },
        {
          label: "Components",
          items: [
            {
              slug: "components/examples",
              label: "Examples",
              attrs: { "data-divider-after": "true" },
            },
            "components/data-display/accordion",
            "components/data-display/alert-item",
            "components/feedback/alert",
            "components/overlays/alert-dialog",
            "components/visual/avatar",
            {
              label: "Badge",
              collapsed: true,
              items: [
                {
                  slug: "components/feedback/counter-badge",
                  label: "Counter Badge",
                },
                {
                  slug: "components/feedback/status-badge",
                  label: "Status Badge",
                },
              ],
            },
            "components/navigation/breadcrumb",
            {
              label: "Button",
              collapsed: true,
              items: [
                {
                  slug: "components/actions/button",
                  label: "Button",
                },
                "components/actions/button-group",
                "components/actions/button-layout",
                "components/actions/split-button",
              ],
            },
            {
              label: "Icon Button",
              collapsed: true,
              items: [
                {
                  slug: "components/actions/icon-button",
                  label: "Icon Button",
                },
                "components/actions/copy-button",
                {
                  slug: "components/actions/icon-button-group",
                  label: "Button Group",
                },
              ],
            },
            {
              label: "Calendar",
              collapsed: true,
              items: [
                {
                  slug: "components/form/calendar",
                  label: "Calendar",
                },
                {
                  slug: "components/form/calendar/calendar-input",
                  label: "Calendar Input",
                },
              ],
            },
            "components/form/caption",
            {
              label: "Card",
              collapsed: true,
              items: [
                {
                  slug: "components/data-display/card",
                  label: "Card",
                },
                {
                  slug: "components/data-display/card-select",
                  label: "Card Select",
                },
                {
                  slug: "components/data-display/draggable-card",
                  label: "Draggable Card",
                },
              ],
            },
            "components/visual/carousel",
            {
              label: "Checkbox",
              collapsed: true,
              items: [
                {
                  slug: "components/form/checkbox",
                  label: "Checkbox",
                },
                {
                  slug: "components/form/checkbox-tree",
                  label: "Checkbox Tree",
                },
              ],
            },
            {
              label: "Date Range Filter",
              collapsed: true,
              items: [
                {
                  slug: "components/form/date-range-filter",
                  label: "Date Range Filter",
                },
                {
                  slug: "components/form/date-range-v2",
                  label: "Date Range V2 (beta)",
                },
              ],
            },
            "components/overlays/dialog",
            "components/markdown-display/diff-viewer",
            {
              label: "Drawer",
              collapsed: true,
              items: [
                {
                  slug: "components/overlays/drawer",
                  label: "Overview",
                },
                {
                  slug: "components/overlays/drawer/header-v2",
                  label: "HeaderV2",
                },
                {
                  slug: "components/overlays/drawer/footer",
                  label: "Footer",
                },
                {
                  slug: "components/overlays/drawer/dual-pane",
                  label: "Dual Pane",
                },
              ],
            },
            {
              label: "Dropdown Menu",
              collapsed: true,
              items: [
                {
                  slug: "components/overlays/dropdown-menu",
                  label: "Overview",
                },
                "components/overlays/dropdown-menu/grouped-items",
                "components/overlays/dropdown-menu/submenus",
                "components/overlays/dropdown-menu/header-and-footer",
                "components/overlays/dropdown-menu/checkbox-items",
                "components/overlays/dropdown-menu/radio-items",
                "components/overlays/dropdown-menu/avatar-items",
                "components/overlays/dropdown-menu/logo-items",
                "components/overlays/dropdown-menu/icon-items",
                "components/overlays/dropdown-menu/indicator-items",
                "components/overlays/dropdown-menu/spinner",
                "components/overlays/dropdown-menu/no-options",
                "components/overlays/dropdown-menu/slot",
              ],
            },
            "components/navigation/file-explorer",
            {
              label: "Form",
              collapsed: true,
              items: [
                {
                  slug: "components/form/form",
                  label: "Form",
                },
                {
                  slug: "components/form/form-input",
                  label: "Form Input",
                },
              ],
            },
            "components/visual/icon",
            "components/visual/illustration",
            {
              label: "Input",
              collapsed: true,
              items: [
                {
                  slug: "components/form/text-input",
                  label: "Text Input",
                },
                {
                  slug: "components/form/time-input",
                  label: "Time Input",
                },
                {
                  slug: "components/form/number-input",
                  label: "Number Input",
                },
              ],
            },
            "components/form/label",
            "components/foundations/layout",
            "components/navigation/link",
            "components/feedback/loading-bar",
            "components/visual/logo",
            "components/markdown-display/markdown-viewer",
            "components/chat/message-bubble",
            "components/data-display/no-data",
            "components/foundations/page",
            "components/navigation/pagination",
            "components/overlays/popover",
            "components/feedback/progress",
            "components/chat/prompt-input",
            "components/form/radio",
            "components/chat/reasoning",
            "components/foundations/sandbox-layout",
            "components/utilities/scroll-area",
            "components/form/search-input",
            {
              label: "Select",
              collapsed: true,
              items: [
                {
                  slug: "components/form/select",
                  label: "Select",
                },
                {
                  slug: "components/form/multi-select",
                  label: "Multi Select",
                },
              ],
            },
            "components/overlays/sheet",
            "components/chat/shimmer",
            "components/navigation/sidebar",
            "components/feedback/skeleton",
            "components/form/slider",
            "components/utilities/spacer",
            "components/data-display/stacked-list",
            "components/data-display/stats-panel",
            "components/navigation/stepper",
            "components/utilities/sticky-list-section",
            "components/form/switch",
            "components/navigation/tabs",
            {
              label: "Table",
              collapsed: true,
              items: [
                {
                  slug: "components/data-display/table-v2",
                  label: "Table",
                },
                {
                  slug: "components/data-display/data-table",
                  label: "Data Table",
                },
              ],
            },
            "components/feedback/tag",
            "components/foundations/text",
            "components/form/textarea",
            "components/overlays/time-ago-card",
            "components/feedback/toast",
            {
              label: "Toggle",
              collapsed: true,
              items: [
                {
                  slug: "components/actions/toggle",
                  label: "Toggle",
                },
                {
                  slug: "components/actions/toggle-group",
                  label: "Toggle Group",
                },
              ],
            },
            "components/overlays/tooltip",
            "components/navigation/tree-view",
            "components/chat/typing-animation",
            "components/data-display/view-only",
            "components/data-display/widgets",
          ],
        },
        {
          label: "Patterns",
          items: [
            {
              label: "Page Layouts",
              collapsed: true,
              items: [
                { slug: "patterns/page-layouts", label: "Overview" },
                {
                  slug: "patterns/page-layouts/standard-page",
                  label: "Standard Page",
                },
                {
                  slug: "patterns/page-layouts/page-with-section-menu",
                  label: "Page with Section Menu",
                },
                {
                  slug: "patterns/page-layouts/main-and-side-columns",
                  label: "Main and Side Columns",
                },
                {
                  slug: "patterns/page-layouts/resizable-split",
                  label: "Resizable Split",
                },
                {
                  slug: "patterns/page-layouts/dashboard-card-layout",
                  label: "Dashboard Card Layout",
                },
              ],
            },
            {
              label: "PLG",
              collapsed: true,
              items: [
                {
                  slug: "growth-patterns/overview",
                  label: "Overview",
                },
                {
                  slug: "growth-patterns/growth-box",
                  label: "Growth Box [WIP]",
                },
              ],
            },
            {
              label: "Steppers",
              collapsed: true,
              items: [
                { slug: "patterns/steppers", label: "Overview" },
                {
                  slug: "patterns/page-layouts/stepped-flow",
                  label: "Stepped Flow",
                },
                {
                  slug: "growth-patterns/single-pane-stepper",
                  label: "Single Pane",
                },
                {
                  slug: "growth-patterns/single-pane-stepper-v2",
                  label: "Single Pane Chat",
                },
                {
                  slug: "growth-patterns/dual-pane-stepper",
                  label: "Dual Pane",
                  attrs: {
                    "aria-disabled": "true",
                    tabindex: -1,
                    onclick: "event.preventDefault(); return false;",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Data Viz",
          items: [
            {
              slug: "data-viz/overview",
              label: "Overview",
              attrs: { "data-icon": "circle-with-sector" },
            },
            { slug: "data-viz/gauge", label: "Gauge" },
            { slug: "data-viz/meter", label: "Meter" },
          ],
        },
      ],
      customCss: [
        "./src/tailwind.css",
        "./src/styles.css",
        "@harnessio/ui/styles.css",
      ],
      components: {
        Head: "./src/components/layout/Head.astro",
        ThemeProvider: "./src/components/layout/ThemeProvider.astro",
        PageFrame: "./src/components/layout/PageFrame.astro",
        TwoColumnContent: "./src/components/layout/TwoColumnContent.astro",
        PageTitle: "./src/components/layout/PageTitle.astro",
        ThemeSelect: "./src/components/layout/ThemeSelect.astro",
        Pagination: "./src/components/layout/PaginationWithFooter.astro",
      },
      expressiveCode: {
        themes: ["github-light", "github-dark"],
      },
    }),
    tailwind({ applyBaseStyles: false }),
    react(),
  ],
  redirects: {
    // Old Introduction page now lives at the homepage.
    "/getting-started/introduction": "/",
    "/components/navigation/single-pane-stepper":
      "/growth-patterns/single-pane-stepper",
    "/components/navigation/dual-pane-stepper":
      "/growth-patterns/dual-pane-stepper",
  },
});
