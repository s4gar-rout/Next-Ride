import { configs } from "../config/env.js";
import {
    registrationOtpTemplate,
    passwordResetOtpTemplate,
} from "../utils/emailTemplates.js";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const EMAIL_TIMEOUT = 15000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidEmail = (email) =>
    typeof email === "string" && EMAIL_REGEX.test(email.trim());

// Send email through Brevo
export const sendEmail = async ({
    to,
    subject,
    htmlContent,
    textContent,
}) => {
    const recipient = typeof to === "string" ? to.trim() : "";

    if (!isValidEmail(recipient)) {
        throw new Error("Invalid recipient email address");
    }

    if (!configs.BREVO_API_KEY || !configs.BREVO_SENDER_EMAIL) {
        throw new Error("Brevo email configuration is incomplete");
    }

    console.info(`Attempting email delivery: "${subject}"`);

    try {
        const response = await fetch(BREVO_API_URL, {
            method: "POST",
            headers: {
                "api-key": configs.BREVO_API_KEY,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                sender: {
                    name: configs.BREVO_SENDER_NAME || "NEXTRIDES",
                    email: configs.BREVO_SENDER_EMAIL,
                },
                to: [{ email: recipient }],
                subject,
                htmlContent,
                textContent,
            }),
            signal: AbortSignal.timeout(EMAIL_TIMEOUT),
        });

        const responseText = await response.text();
        let data = null;

        if (responseText) {
            try {
                data = JSON.parse(responseText);
            } catch {
                throw new Error(
                    "Invalid response received from email provider"
                );
            }
        }

        if (!response.ok) {
            console.error("Email provider rejected request:", {
                status: response.status,
                subject,
            });
            const error = new Error(
                "Unable to send email at the moment. Please try again shortly."
            );
            error.statusCode = 503;
            throw error;
        }

        console.info(`Email delivered successfully: "${subject}"`);
        return data;
    } catch (error) {
        if (
            error.name === "TimeoutError" ||
            error.name === "AbortError"
        ) {
            console.error(`Email delivery timed out: "${subject}"`);
            throw new Error("Email service request timed out");
        }

        console.error(
            `Email delivery failed: "${subject}" - ${error.message}`
        );
        throw error;
    }
};

// Send registration OTP
export const sendOTPEmail = async (email, otp) => {
    const { html, text } = registrationOtpTemplate({
        otp,
        expiryMinutes: 5,
        supportEmail: configs.SUPPORT_EMAIL,
        supportPhone: configs.SUPPORT_PHONE,
    });

    return sendEmail({
        to: email,
        subject: "Verify Your Email – NEXTRIDES",
        htmlContent: html,
        textContent: text,
    });
};

// Send password reset OTP
export const sendPasswordResetOTPEmail = async (email, otp) => {
    const { html, text } = passwordResetOtpTemplate({
        otp,
        expiryMinutes: 5,
        supportEmail: configs.SUPPORT_EMAIL,
        supportPhone: configs.SUPPORT_PHONE,
    });

    return sendEmail({
        to: email,
        subject: "Password Reset Request – NEXTRIDES",
        htmlContent: html,
        textContent: text,
    });
};
