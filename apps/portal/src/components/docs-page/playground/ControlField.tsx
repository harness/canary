import type { FC } from "react";
import {
  Input,
  Label,
  NumberInput,
  Select,
  Switch,
  TextInput,
  Tooltip,
} from "@harnessio/ui/components";
import type { PropControl } from "./types";

export interface ControlFieldProps {
  prop: PropControl;
  value: unknown;
  onChange: (value: unknown) => void;
}

// Tooltips on the control labels open above, centered on the info icon.
const labelTooltip = (content = "") =>
  ({ content, side: "top", align: "center" }) as const;

const ControlField: FC<ControlFieldProps> = ({ prop, value, onChange }) => {
  switch (prop.type) {
    case "boolean": {
      const toggle = (
        <Switch
          label={prop.name}
          checked={Boolean(value)}
          onCheckedChange={onChange}
          disabled={prop.disabled}
        />
      );
      return prop.description ? (
        <Tooltip content={prop.description} side="top" align="center">
          <div>{toggle}</div>
        </Tooltip>
      ) : (
        toggle
      );
    }

    case "number":
      return (
        <NumberInput
          size="sm"
          label={prop.name}
          tooltipContent={prop.description}
          tooltipProps={labelTooltip(prop.description)}
          optional={!prop.required}
          value={typeof value === "number" ? value : ""}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      );

    case "select": {
      // `Label` switches its tooltip icon off when the field is disabled. These controls explain
      // *why* they are disabled, so for a disabled select render the label ourselves (enabled)
      // and leave the `Select` itself unlabelled — the info icon then stays hoverable.
      const keepTooltipActive = prop.disabled && !!prop.description;
      // Shared id so the standalone label still names the select trigger.
      const controlId = `playground-${prop.name}`;
      const select = (
        <Select
          size="sm"
          id={controlId}
          label={keepTooltipActive ? undefined : prop.name}
          tooltipContent={prop.description}
          tooltipProps={labelTooltip(prop.description)}
          optional={!prop.required}
          disabled={prop.disabled}
          value={typeof value === "string" ? value : undefined}
          onChange={(v) => onChange(v)}
          options={(prop.options ?? []).map((opt) => ({
            label: opt,
            value: opt,
          }))}
        />
      );
      return keepTooltipActive ? (
        <div className="flex flex-col gap-cn-3xs">
          <Label
            htmlFor={controlId}
            optional={!prop.required}
            tooltipContent={prop.description}
            tooltipProps={labelTooltip(prop.description)}
            className="cn-label-disabled"
          >
            {prop.name}
          </Label>
          {select}
        </div>
      ) : (
        select
      );
    }

    case "color": {
      const colorInput = (
        <Input
          size="sm"
          label={prop.name}
          optional={!prop.required}
          type="color"
          value={typeof value === "string" ? value : "#000000"}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      return prop.description ? (
        <Tooltip content={prop.description} side="top" align="center">
          <div>{colorInput}</div>
        </Tooltip>
      ) : (
        colorInput
      );
    }

    default:
      return (
        <TextInput
          size="sm"
          label={prop.name}
          tooltipContent={prop.description}
          tooltipProps={labelTooltip(prop.description)}
          optional={!prop.required}
          type="text"
          placeholder={prop.placeholder}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
};

export default ControlField;
