import { type FC, useMemo, useState } from "react";
import {
  Button,
  CopyButton,
  Drawer,
  IconV2,
  TooltipProvider,
} from "@harnessio/ui/components";
import { TranslationProvider } from "@harnessio/ui/context";
import ControlField from "./ControlField";
import type { PropControl } from "./types";

// Drawer.Footer's structured API: primaryButton / secondaryButton / tertiaryButton.
// The preview stage shows the TRIGGER; the footer is visible inside the open drawer.

interface State {
  size: "sm" | "md" | "lg";
  primaryLabel: string;
  primaryTheme: "default" | "danger";
  showSecondary: boolean;
  secondaryLabel: string;
  showTertiary: boolean;
  tertiaryLabel: string;
}

const INITIAL_STATE: State = {
  size: "md",
  primaryLabel: "Save",
  primaryTheme: "default",
  showSecondary: true,
  secondaryLabel: "Cancel",
  showTertiary: false,
  tertiaryLabel: "Back",
};

function generateCode(s: State): string {
  const props: string[] = [];
  if (s.showTertiary)
    props.push(
      `tertiaryButton={<Button variant="ghost">${s.tertiaryLabel}</Button>}`,
    );
  if (s.showSecondary)
    props.push(
      `secondaryButton={\n        <Drawer.Close asChild>\n          <Button variant="outline">${s.secondaryLabel}</Button>\n        </Drawer.Close>\n      }`,
    );
  props.push(
    `primaryButton={<Button${s.primaryTheme === "danger" ? ' theme="danger"' : ""}>${s.primaryLabel}</Button>}`,
  );

  return `<Drawer.Root>
  <Drawer.Trigger>
    <Button>Open drawer</Button>
  </Drawer.Trigger>

  <Drawer.Content size="${s.size}">
    <Drawer.Header title="Pipeline Settings" icon="settings" />
    <Drawer.Body>
      <p>Drawer body content goes here.</p>
    </Drawer.Body>
    <Drawer.Footer
      ${props.join("\n      ")}
    />
  </Drawer.Content>
</Drawer.Root>`;
}

const DrawerFooterPlayground: FC = () => {
  const [state, setState] = useState<State>(INITIAL_STATE);
  const [nonce, setNonce] = useState(0);

  const set = <K extends keyof State>(key: K, value: State[K]) =>
    setState((prev) => ({ ...prev, [key]: value }));

  const reset = () => {
    setState(INITIAL_STATE);
    setNonce((n) => n + 1);
  };

  const controls: PropControl[] = [
    {
      name: "size",
      type: "select",
      options: ["sm", "md", "lg"],
      description: "Width of the drawer (Drawer.Content)",
    },
    {
      name: "primaryLabel",
      type: "text",
      required: true,
      description: "Label of the primary action",
    },
    {
      name: "primaryTheme",
      type: "select",
      options: ["default", "danger"],
      description: "Theme of the primary action button",
    },
    {
      name: "secondaryLabel",
      type: "text",
      description: "Label of the secondary action (closes the drawer)",
    },
    {
      name: "tertiaryLabel",
      type: "text",
      description: "Label of the tertiary action (pinned to the left)",
    },
    {
      name: "showSecondary",
      type: "boolean",
      description: "Render the secondary action",
    },
    {
      name: "showTertiary",
      type: "boolean",
      description: "Render the tertiary action, pinned to the left",
    },
  ];

  const inputControls = controls.filter((c) => c.type !== "boolean");
  const booleanControls = controls.filter((c) => c.type === "boolean");

  const renderControl = (prop: PropControl) => (
    <ControlField
      key={prop.name}
      prop={prop}
      value={state[prop.name as keyof State]}
      onChange={(v) => set(prop.name as keyof State, v as never)}
    />
  );

  const preview = (
    <Drawer.Root key={nonce}>
      <Drawer.Trigger>
        <Button>Open drawer</Button>
      </Drawer.Trigger>
      <Drawer.Content size={state.size}>
        <Drawer.Header title="Pipeline Settings" icon="settings" />
        <Drawer.Body>
          <p>Drawer body content goes here.</p>
        </Drawer.Body>
        <Drawer.Footer
          tertiaryButton={
            state.showTertiary ? (
              <Button variant="ghost">{state.tertiaryLabel}</Button>
            ) : undefined
          }
          secondaryButton={
            state.showSecondary ? (
              <Drawer.Close asChild>
                <Button variant="outline">{state.secondaryLabel}</Button>
              </Drawer.Close>
            ) : undefined
          }
          primaryButton={
            <Button theme={state.primaryTheme}>{state.primaryLabel}</Button>
          }
        />
      </Drawer.Content>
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

export default DrawerFooterPlayground;
