import { useRef } from "react";
import { authLabelClass } from "./authStyles";

const OTP_LENGTH = 6;

export default function OtpInput({
  id = "otp",
  label = "Verification code",
  value = "",
  onChange,
  error = "",
  disabled = false,
}) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, idx) => value[idx] || "");

  const focusIndex = (index) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputsRef.current[clamped]?.focus();
    inputsRef.current[clamped]?.select();
  };

  const handleInputChange = (index, event) => {
    const raw = event.target.value.replace(/\D/g, "");

    if (!raw) {
      const next = digits.slice();
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    if (raw.length > 1) {
      const next = digits.slice();
      raw
        .slice(0, OTP_LENGTH)
        .split("")
        .forEach((digit, offset) => {
          const targetIndex = raw.length === OTP_LENGTH ? offset : index + offset;
          if (targetIndex < OTP_LENGTH) {
            next[targetIndex] = digit;
          }
        });
      onChange(next.join(""));
      const nextFocus =
        raw.length === OTP_LENGTH
          ? OTP_LENGTH - 1
          : Math.min(index + raw.length, OTP_LENGTH - 1);
      focusIndex(nextFocus);
      return;
    }

    const next = digits.slice();
    next[index] = raw;
    onChange(next.join(""));

    if (index < OTP_LENGTH - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      if (!digits[index] && index > 0) {
        event.preventDefault();
        const next = digits.slice();
        next[index - 1] = "";
        onChange(next.join(""));
        focusIndex(index - 1);
      }
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusIndex(index - 1);
      return;
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (event) => {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    event.preventDefault();
    onChange(pasted);
    focusIndex(Math.min(pasted.length - 1, OTP_LENGTH - 1));
  };

  return (
    <div>
      {label && (
        <label htmlFor={`${id}-0`} className={authLabelClass}>
          {label}
        </label>
      )}

      <div
        className={`rounded-xl transition-colors ${
          error ? "border border-red-400/80 bg-red-500/5 p-2.5" : ""
        }`}
      >
        {error && (
          <div
            role="alert"
            className="mb-2 text-center text-xs font-medium text-[var(--nex-error)]"
          >
            {error}
          </div>
        )}
        <div
          role="group"
          aria-label="6-digit verification code"
          className="grid grid-cols-6 gap-2 sm:gap-2.5"
        >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputsRef.current[index] = element;
            }}
            id={`${id}-${index}`}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={OTP_LENGTH}
            value={digit}
            disabled={disabled}
            title={error || undefined}
            aria-label={`Digit ${index + 1} of ${OTP_LENGTH}${error ? `. ${error}` : ""}`}
            aria-invalid={Boolean(error)}
            onChange={(event) => handleInputChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            onFocus={(event) => event.target.select()}
            className={`h-12 w-full rounded-xl border bg-[var(--nex-input-bg)] text-center text-lg font-bold text-[var(--nex-text)] outline-none transition-colors focus:ring-2 disabled:cursor-not-allowed disabled:opacity-55 ${
              error
                ? "border-red-400/75 focus:border-red-300 focus:ring-red-400/20"
                : "border-[var(--nex-input-border)] focus:border-[var(--nex-focus-ring)] focus:ring-[#80AFFF]/20"
            }`}
          />
        ))}
        </div>
      </div>
    </div>
  );
}
