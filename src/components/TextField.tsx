"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { Icon, type IconName } from "./Icon";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: IconName;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
  inputRef?: Ref<HTMLInputElement>;
};

export function TextField({
  label,
  icon,
  error,
  hint,
  trailing,
  inputRef,
  className = "",
  id,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label className="field-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="field-control">
        {icon ? <Icon name={icon} size={18} className="field-icon" /> : null}
        <input
          ref={inputRef}
          id={inputId}
          className={`field-input ${className}`.trim()}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...props}
        />
        {trailing}
      </div>
      {error ? (
        <p className="field-error" id={`${inputId}-error`}>
          {error}
        </p>
      ) : hint ? (
        <p className="field-hint" id={`${inputId}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
