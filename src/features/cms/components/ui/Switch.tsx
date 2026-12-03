"use client";
interface Props {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}
export function Switch({ checked, onCheckedChange, label, disabled }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={`cms-switch ${checked ? "is-on" : ""}`}
    >
      <span />
    </button>
  );
}
