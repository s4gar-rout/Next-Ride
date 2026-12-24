
import { configs } from "../config/env.js";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const EMAIL_TIMEOUT = 15000;

// Send email through Brevo
export const sendEmail = async ({
    to,
    subject,
    htmlContent,
    textContent
}) => {
    try {
        const response = await fetch(BREVO_API_URL, {
            method: "POST",
            headers: {
                "api-key": configs.BREVO_API_KEY,
                "Content-Type": "application/json",
                Accept: "application/json"
            },
            body: JSON.stringify({
                sender: {
                    name: configs.BREVO_SENDER_NAME,
                    email: configs.BREVO_EMAIL
                },
                to: [{ email: to }],
                subject,
                htmlContent,
                textContent
            }),
            signal: AbortSignal.timeout(EMAIL_TIMEOUT)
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
            const error = new Error(
                data?.message || "Email sending failed"
            );

            error.statusCode = response.status;
            throw error;
        }

        return data;

    } catch (error) {
        if (
            error.name === "TimeoutError" ||
            error.name === "AbortError"
        ) {
            throw new Error("Email service request timed out");
        }

        throw error;
    }
};

// Send registration OTP
export const sendOTPEmail = async (email, otp) => {
    return sendEmail({
        to: email,
        subject: "NEXTRIDE - Email Verification OTP",

        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px; border: 1px solid #eee; border-radius: 10px;">
                <h2 style="color: #222;">Verify Your Email</h2>

                <p>Welcome to NEXTRIDE!</p>

                <p>Use the following OTP to verify your email address:</p>

                <h1 style="letter-spacing: 8px; color: #111;">
                    ${otp}
                </h1>

                <p>This OTP is valid for <strong>5 minutes</strong>.</p>

                <p>If you did not request this verification, please ignore this email.</p>

                <hr style="border: none; border-top: 1px solid #eee;">

                <p style="font-size: 12px; color: #777;">
                    This is an automated email from NEXTRIDE. Please do not reply.
                </p>
            </div>
        `,

        textContent: `
Welcome to NEXTRIDE!

Your email verification OTP is: ${otp}

This OTP is valid for 5 minutes.

If you did not request this verification, please ignore this email.

NEXTRIDE Team
        `
    });
};


//
export const sendPasswordResetOTPEmail = async (email, otp) => {
    return sendEmail({
        to: email,
        subject: "NEXTRIDE - Password Reset OTP",

        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px; border: 1px solid #eee; border-radius: 10px;">
                <h2 style="color: #222;">Reset Your Password</h2>

                <p>We received a request to reset your NEXTRIDE account password.</p>

                <p>Your password reset OTP is:</p>

                <h1 style="letter-spacing: 8px; color: #111;">
                    ${otp}
                </h1>

                <p>This OTP is valid for <strong>5 minutes</strong>.</p>

                <p>If you did not request a password reset, please ignore this email.</p>

                <p style="font-size: 12px; color: #777;">
                    NEXTRIDE Team
                </p>
            </div>
        `,

        textContent: `
Your NEXTRIDE password reset OTP is: ${otp}

This OTP is valid for 5 minutes.

If you did not request a password reset, please ignore this email.

NEXTRIDE Team
        `
    });
};

