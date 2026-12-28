import { FiPhone } from "react-icons/fi";

export default function BookingContactFields({
  phone,
  specialInstructions,
  errors = {},
  onChange,
}) {
  return (
    <div className="space-y-4 border-t border-[var(--nex-border)] pt-5">
      <h3 className="text-sm font-bold text-[var(--nex-text)]">
        Contact &amp; Notes
      </h3>

      <div>
        <label
          htmlFor="booking-phone"
          className="mb-1.5 block text-xs font-semibold text-[var(--nex-text)]"
        >
          Contact Mobile Number *
        </label>
        <div className="relative">
          <FiPhone
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]"
          />
          <input
            id="booking-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={onChange}
            placeholder="10-digit Indian mobile number"
            className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] py-3 pl-10 pr-4 text-sm text-[var(--nex-text)] placeholder:text-[var(--nex-text-muted)] focus:border-[var(--nex-focus-ring)] focus:outline-none"
          />
        </div>
        {errors.phone && (
          <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="booking-instructions"
          className="mb-1.5 block text-xs font-semibold text-[var(--nex-text)]"
        >
          Special Instructions (Optional)
        </label>
        <textarea
          id="booking-instructions"
          name="specialInstructions"
          rows={3}
          maxLength={500}
          value={specialInstructions}
          onChange={onChange}
          placeholder="Any landmark, flight/train timing, or seating preference..."
          className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm text-[var(--nex-text)] placeholder:text-[var(--nex-text-muted)] focus:border-[var(--nex-focus-ring)] focus:outline-none"
        />
        {errors.specialInstructions && (
          <p className="mt-1 text-xs text-rose-500">
            {errors.specialInstructions}
          </p>
        )}
      </div>
    </div>
  );
}
