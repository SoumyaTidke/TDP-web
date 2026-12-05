import { forwardRef, useId } from "react";

// Works with input, textarea and select.  Usage:
//   <FormField label="Order ID" error="Required" />
//   <FormField as="textarea" label="Description" />
//   <FormField as="select" label="Platform"><option>...</option></FormField>
const FormField = forwardRef(function FormField(
  { label, error, hint, as = "input", className = "", children, ...rest },
  ref
) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  const Tag = as;
  const describedBy =
    [hint && hintId, error && errId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
        {rest.required && (
          <span className="text-danger" aria-hidden="true"> *</span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <Tag
        id={id}
        ref={ref}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        className={`input ${as === "textarea" ? "min-h-[120px] py-3" : ""} ${
          error ? "!border-danger" : ""
        } ${className}`}
        {...rest}
      >
        {as === "select" ? children : undefined}
      </Tag>
      {error && (
        <p id={errId} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
});

export default FormField;