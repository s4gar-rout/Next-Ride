import { useState } from "react";
import { FiEye, FiEyeOff, FiLock } from "react-icons/fi";
import {
  authIconClass,
  authInputClass,
  authLabelClass,
  authToggleButtonClass,
} from "./authStyles";

export default function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  error = "",
  disabled = false,
  helperText = "",
  labelAction = null,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      {labelAction ? (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="text-xs font-semibold text-[var(--nex-text)]"
          >
            {label}
          </label>
          {labelAction}
        </div>
      ) : (
        <label htmlFor={id} className={authLabelClass}>
          {label}
        </label>
      )}

      <div className="relative">
        <FiLock size={16} className={authIconClass} />

        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={error || placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          title={error || undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={helperText ? `${id}-hint` : undefined}
          className={`${authInputClass(error)} pr-12`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className={authToggleButtonClass}
        >
          {visible ? <FiEyeOff size={16} /> : <FiEye size={16} />}
        </button>
      </div>

      {!error && helperText && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-[var(--nex-text-muted)]">
          {helperText}
        </p>
      )}
    </div>
  );
}
