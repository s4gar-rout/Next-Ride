const toMinutes = (hhmm) => {
    if (typeof hhmm !== 'string' || !/^\d{1,2}:\d{2}$/.test(hhmm.trim())) {
        return null;
    }
    const [h, m] = hhmm.trim().split(':').map(Number);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
};

export const isTimeInNightWindow = (scheduledTime, windowStart = '22:00', windowEnd = '06:00') => {
    const t = toMinutes(scheduledTime);
    const start = toMinutes(windowStart);
    const end = toMinutes(windowEnd);
    if (t === null || start === null || end === null) return false;

    if (start <= end) {
        return t >= start && t < end;
    }
    // Window crosses midnight (e.g. 22:00 -> 06:00)
    return t >= start || t < end;
};

export const calculateNightCharge = ({
    enabled = false,
    amount = 0,
    chargeType = 'fixed',
    startTime = '22:00',
    endTime = '06:00',
    scheduledTime = null,
    nights = 1,
}) => {
    if (!enabled || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return 0;
    }
    if (scheduledTime && !isTimeInNightWindow(scheduledTime, startTime, endTime)) {
        return 0;
    }
    const base = Number(amount);
    if (chargeType === 'per-night') {
        return Number((base * Math.max(1, Number(nights) || 1)).toFixed(2));
    }
    return Number(base.toFixed(2));
};

export const calculateAuthoritativePricing = ({
    baseFare = 0,
    includedKm = 0,
    actualKm = 0,
    extraKmRate = 0,
    includedHours = 0,
    actualHours = 0,
    extraHourRate = 0,
    nightChargeConfig = {},
    driverAllowance = 0,
    otherCharges = 0,
}) => {
    const safeBase = Math.max(0, Number(baseFare) || 0);
    const extraKm = Math.max(0, (Number(actualKm) || 0) - (Number(includedKm) || 0));
    const extraKmCharge = Number((extraKm * Math.max(0, Number(extraKmRate) || 0)).toFixed(2));

    const extraHours = Math.max(0, (Number(actualHours) || 0) - (Number(includedHours) || 0));
    const extraHourCharge = Number((extraHours * Math.max(0, Number(extraHourRate) || 0)).toFixed(2));

    const nightCharge = calculateNightCharge(nightChargeConfig);
    const safeDriverAllowance = Math.max(0, Number(driverAllowance) || 0);
    const safeOtherCharges = Math.max(0, Number(otherCharges) || 0);

    const estimatedTotal = Number(
        (safeBase + extraKmCharge + extraHourCharge + nightCharge + safeDriverAllowance + safeOtherCharges).toFixed(2)
    );

    return {
        baseFare: safeBase,
        includedKm: Math.max(0, Number(includedKm) || 0),
        actualKm: Math.max(0, Number(actualKm) || 0),
        extraKm,
        extraKmRate: Math.max(0, Number(extraKmRate) || 0),
        extraKmCharge,
        includedHours: Math.max(0, Number(includedHours) || 0),
        actualHours: Math.max(0, Number(actualHours) || 0),
        extraHours,
        extraHourRate: Math.max(0, Number(extraHourRate) || 0),
        extraHourCharge,
        nightCharge,
        driverAllowance: safeDriverAllowance,
        otherCharges: safeOtherCharges,
        estimatedTotal,
    };
};
