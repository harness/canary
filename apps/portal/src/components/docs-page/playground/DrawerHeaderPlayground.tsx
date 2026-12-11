import { type FC, useMemo, useState } from "react";
import {
  Button,
  ButtonLayout,
  CopyButton,
  Drawer,
  IconV2,
  Layout,
  Tabs,
  Text,
  TooltipProvider,
} from "@harnessio/ui/components";
import { TranslationProvider } from "@harnessio/ui/context";
import ControlField from "./ControlField";
import type { PropControl } from "./types";

// Drawer is an overlay: its content portals over the page, so the preview stage
// shows the TRIGGER. Clicking it opens the real drawer with the configured header.

const TABS = [
  { label: "Overview", value: "overview" },
  { label: "Logs", value: "logs" },
  { label: "Artifacts", value: "artifacts", counter: 3 },
  { label: "Tests", value: "tests", disabled: true },
];

type Preset = "custom" | "basic" | "full" | "tabs" | "loading";

interface State {
  preset: Preset;
  iconName: "settings" | "pipeline" | "repository";
  size: "sm" | "md" | "lg";
  title: string;
  tagline: string;
  description: string;
  decoration: "none" | "icon" | "logo";
  actions: boolean;
  metadata: boolean;
  tabs: boolean;
  hideClose: boolean;
  isLoading: boolean;
}

const INITIAL_STATE: State = {
  preset: "basic",
  iconName: "settings",
  size: "md",
  title: "Pipeline Settings",
  tagline: "",
  description: "Configure your pipeline execution settings",
  decoration: "icon",
  actions: false,
  metadata: false,
  tabs: false,
  hideClose: false,
  isLoading: false,
};

// Each preset mirrors one of the examples on this page. Picking one loads its
// values into the controls; editing any control afterwards switches to "custom".
const PRESETS: Record<Exclude<Preset, "custom">, Partial<State>> = {
  basic: {},
  full: {
    title: "my-service",
    description: "Production deployment service",
    decoration: "logo",
    actions: true,
    metadata: true,
  },
  tabs: {
    title: "Build #1234",
    description: "Triggered by push to main",
    iconName: "pipeline",
    actions: true,
    tabs: true,
  },
  loading: {
    title: "Loading Resource...",
    description: "Fetching details",
    iconName: "repository",
    actions: true,
    metadata: true,
    isLoading: true,
  },
};

// Only emit props that differ from the component defaults, mirroring the preview.
function generateCode(s: State): string {
  const attrs: string[] = [`title="${s.title}"`];
  if (s.tagline) attrs.push(`tagline="${s.tagline}"`);
  if (s.description) attrs.push(`description="${s.description}"`);
  if (s.decoration === "icon") attrs.push(`icon="${s.iconName}"`);
  if (s.decoration === "logo") attrs.push("icon={{ logo: 'harness' }}");
  if (s.actions)
    attrs.push(`actions={
      <ButtonLayout.Root>
        <ButtonLayout.Primary>
          <Button size="sm">Deploy</Button>
        </ButtonLayout.Primary>
        <ButtonLayout.Secondary>
          <Button size="sm" variant="outline">Edit</Button>
        </ButtonLayout.Secondary>
      </ButtonLayout.Root>
    }`);
  if (s.tabs)
    attrs.push(`tabs={[
      { label: 'Overview', value: 'overview' },
      { label: 'Logs', value: 'logs' },
      { label: 'Artifacts', value: 'artifacts', counter: 3 },
      { label: 'Tests', value: 'tests', disabled: true },
    ]}`);
  if (s.hideClose) attrs.push("hideClose");
  if (s.isLoading) attrs.push("isLoading");

  const multiline = attrs.some((a) => a.includes("\n"));
  const open = multiline
    ? `<Drawer.Header\n      ${attrs.join("\n      ")}\n    >`
    : `<Drawer.Header ${attrs.join(" ")}>`;
  const header = s.metadata
    ? `${open}
      <Layout.Horizontal gap="lg">
        <Text variant="body-normal" color="foreground-3">Last deployed: 2 hours ago</Text>
        <Text variant="body-normal" color="foreground-3">Region: us-west-2</Text>
      </Layout.Horizontal>
    </Drawer.Header>`
    : open.replace(/>$/, " />");

  const inner = `<Drawer.Content size="${s.size}">
    ${header}
    <Drawer.Body>
      <p>Drawer body content goes here.</p>
    </Drawer.Body>
  </Drawer.Content>`;

  const wrapped = s.tabs
    ? `<Tabs.Root value={tab} onValueChange={setTab}>
    ${inner}
  </Tabs.Root>`
    : inner;

  return `<Drawer.Root>
  <Drawer.Trigger>
    <Button>Open drawer</Button>
  </Drawer.Trigger>
  ${wrapped}
</Drawer.Root>`;
}

const DrawerHeaderPlayground: FC = () => {
  const [state, setState] = useState<State>(INITIAL_STATE);
  const [tab, setTab] = useState("overview");
  // Drawer is uncontrolled; bump on reset so the keyed Root remounts (closing it).
  const [nonce, setNonce] = useState(0);

  const set = <K extends keyof State>(key: K, value: State[K]) =>
    setState((prev) => ({ ...prev, [key]: value, preset: "custom" }));

  const applyPreset = (preset: Preset) => {
    if (preset === "custom") return setState((prev) => ({ ...prev, preset }));
    setTab("overview");
    setState({ ...INITIAL_STATE, ...PRESETS[preset], preset });
  };

  const reset = () => {
    setState(INITIAL_STATE);
    setTab("overview");
    setNonce((n) => n + 1);
  };

  const controls: PropControl[] = [
    {
      name: "preset",
      type: "select",
      options: ["custom", "basic", "full", "tabs", "loading"],
      description:
        "Load an example: basic, full (logo, actions, metadata), tabs or loading",
    },
    {
      name: "size",
      type: "select",
      options: ["sm", "md", "lg"],
      description: "Width of the drawer (Drawer.Content)",
    },
    {
      name: "title",
      type: "text",
      required: true,
      description: "Heading and the drawer's accessible name",
    },
    {
      name: "tagline",
      type: "text",
      description: "Tagline / breadcrumb rendered above the title",
    },
    {
      name: "description",
      type: "text",
      description: "Supporting text below the title",
    },
    {
      name: "decoration",
      type: "select",
      options: ["none", "icon", "logo"],
      description: "Show an icon, a logo, or neither before the title",
    },
    {
      name: "actions",
      type: "boolean",
      description: "Render action buttons to the right of the title",
    },
    {
      name: "children",
      type: "boolean",
      description: "Metadata slot between the description and tabs",
    },
    {
      name: "tabs",
      type: "boolean",
      description: "Render an underlined tab strip at the bottom",
    },
    {
      name: "hideClose",
      type: "boolean",
      description: "Hide the ✕ close button",
    },
    {
      name: "isLoading",
      type: "boolean",
      description: "Hide actions and show a skeleton for metadata",
    },
  ];

  const valueOf = (name: string) =>
    name === "children" ? state.metadata : state[name as keyof State];
  const onChangeOf = (name: string, v: unknown) =>
    name === "preset"
      ? applyPreset(v as Preset)
      : set(
          (name === "children" ? "metadata" : name) as keyof State,
          v as never,
        );

  const inputControls = controls.filter((c) => c.type !== "boolean");
  const booleanControls = controls.filter((c) => c.type === "boolean");

  const renderControl = (prop: PropControl) => (
    <ControlField
      key={prop.name}
      prop={prop}
      value={valueOf(prop.name)}
      onChange={(v) => onChangeOf(prop.name, v)}
    />
  );

  const header = (
    <Drawer.Header
      title={state.title}
      tagline={state.tagline || undefined}
      description={state.description || undefined}
      icon={
        state.decoration === "icon"
          ? state.iconName
          : state.decoration === "logo"
            ? { logo: "harness" }
            : undefined
      }
      actions={
        state.actions ? (
          <ButtonLayout.Root>
            <ButtonLayout.Primary>
              <Button size="sm">Deploy</Button>
            </ButtonLayout.Primary>
            <ButtonLayout.Secondary>
              <Button size="sm" variant="outline">
                Edit
              </Button>
            </ButtonLayout.Secondary>
          </ButtonLayout.Root>
        ) : undefined
      }
      tabs={state.tabs ? TABS : undefined}
      hideClose={state.hideClose}
      isLoading={state.isLoading}
    >
      {state.metadata ? (
        <Layout.Horizontal gap="lg">
          <Text variant="body-normal" color="foreground-3">
            Last deployed: 2 hours ago
          </Text>
          <Text variant="body-normal" color="foreground-3">
            Region: us-west-2
          </Text>
        </Layout.Horizontal>
      ) : undefined}
    </Drawer.Header>
  );

  const content = (
    <Drawer.Content size={state.size}>
      {header}
      <Drawer.Body>
        <p>Drawer body content goes here.</p>
      </Drawer.Body>
    </Drawer.Content>
  );

  const preview = (
    <Drawer.Root key={nonce}>
      <Drawer.Trigger>
        <Button>Open drawer</Button>
      </Drawer.Trigger>
      {state.tabs ? (
        <Tabs.Root value={tab} onValueChange={setTab}>
          {content}
        </Tabs.Root>
      ) : (
        content
      )}
    </Drawer.Root>
  );

  const code = useMemo(() => generateCode(state), [state]);

  return (
    <TranslationProvider>
      <TooltipProvider>
        <div className="bg-cn-1 not-content my-cn-3xl overflow-hidden rounded-cn-6 border">
          <div className="bg-cn-2 relative flex flex-col items-center gap-cn-xs p-cn-3xl">
            <Button
              variant="outline"
              size="sm"
              iconOnly
              onClick={reset}
              className="absolute right-cn-sm top-cn-sm z-10"
              tooltipProps={{ content: "Reset to defaults" }}
            >
              <IconV2 name="refresh" />
            </Button>
            {preview}
            <span className="text-cn-size-1 text-cn-3">
              Opens as a drawer over the page
            </span>
          </div>

          <div className="bg-cn-1 grid grid-cols-3 gap-cn-lg border-t p-cn-md">
            {inputControls.map(renderControl)}
          </div>
          <div className="bg-cn-1 grid grid-cols-3 gap-cn-lg border-t p-cn-md">
            {booleanControls.map(renderControl)}
          </div>

          <details className="example-expand bg-cn-2 relative border-t p-cn-sm">
            <CopyButton
              buttonVariant="transparent"
              className="absolute right-cn-sm top-cn-sm"
              name={code}
            />
            <summary className="flex cursor-pointer select-none items-center gap-cn-3xs text-cn-size-2">
              Show code
            </summary>
            <pre
              className="font-body-code p-cn-3xs text-cn-size-2 leading-6"
              style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
            >
              {code}
            </pre>
          </details>
        </div>
      </TooltipProvider>
    </TranslationProvider>
  );
};

export default DrawerHeaderPlayground;
