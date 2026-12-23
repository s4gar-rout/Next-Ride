
import { createHmac, timingSafeEqual } from "node:crypto";
import { configs } from "../config/env.js";

// Generate HMAC-SHA256 hash of OTP
export const hashOTP = (otp) => {
    return createHmac("sha256", configs.OTP_HASH_SECRET)
        .update(String(otp))
        .digest("hex");
};

// Securely verify submitted OTP
export const verifyOTP = (otp, storedHash) => {
    if (
        typeof storedHash !== "string" ||
        !/^[a-f0-9]{64}$/i.test(storedHash)
    ) {
        return false;
    }

    const submittedBuffer = Buffer.from(hashOTP(otp), "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    return timingSafeEqual(submittedBuffer, storedBuffer);
};
