
import { createHmac, timingSafeEqual } from "node:crypto";
import { configs } from "../config/env.js";

export const hashOTP = (otp) => {
    return createHmac("sha256", configs.OTP_HASH_SECRET)
        .update(String(otp))
        .digest("hex");
};

export const verifyOTP = (otp, storedHash) => {
    const submittedHash = hashOTP(otp);

    const submittedBuffer = Buffer.from(submittedHash, "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    return (
        submittedBuffer.length === storedBuffer.length &&
        timingSafeEqual(submittedBuffer, storedBuffer)
    );
};
