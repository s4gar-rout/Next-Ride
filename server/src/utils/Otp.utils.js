
import { randomInt } from "node:crypto";

// Generate a cryptographically secure 6-digit OTP
export const generateOTP = () => {
    return randomInt(0, 1000000)
        .toString()
        .padStart(6, "0");
};
