"use client";

import { createContext, type InputHTMLAttributes, type ReactNode, useContext } from "react";
import { cn } from "../lib/cn";
import type { FieldErrors } from "../lib/errors";

const FormErrorsContext = createContext<FieldErrors>({});

export function FormErrorsProvider({
  errors,
  children,
}: {
  errors: FieldErrors;
  children: ReactNode;
}) {
  return <FormErrorsContext.Provider value={errors}>{children}</FormErrorsContext.Provider>;
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

type FieldProps = {
  label: string;
  name: string;
  hint?: string;
  children: ReactNode;
};

/** Label + control + the validation error for `name`, if any. */
export function Field({ label, name, hint, children }: FieldProps) {
  const errors = useContext(FormErrorsContext)[name];
  return (
    <div className="mb-3 grid gap-1 sm:grid-cols-[9rem_1fr] sm:items-start sm:gap-3">
      <label htmlFor={name} className="pt-1.5 text-sm font-medium text-slate-700">
        {label}
      </label>
      <div>
        {children}
        {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        {errors?.map((message) => (
          <p key={message} role="alert" className="mt-1 text-xs text-red-600">
            {message}
          </p>
        ))}
      </div>
    </div>
  );
}

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "name"> & {
  label: string;
  name: string;
  hint?: string;
};

export function TextField({ label, name, hint, className, ...props }: TextFieldProps) {
  return (
    <Field label={label} name={name} hint={hint}>
      <input id={name} name={name} className={cn(inputClass, className)} {...props} />
    </Field>
  );
}

type SelectFieldProps = {
  label: string;
  name: string;
  defaultValue?: string;
  options: Array<{ value: string; label: string }>;
};

export function SelectField({ label, name, defaultValue, options }: SelectFieldProps) {
  return (
    <Field label={label} name={name}>
      <select id={name} name={name} defaultValue={defaultValue} className={inputClass}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export { inputClass };
