
import { configs } from '../config/env.js';

export const sendEmail = async ({
    to,
    subject,
    htmlContent,
    textContent,
}) => {
    try {
        const response = await fetch(
            'https://api.brevo.com/v3/smtp/email',
            {
                method: 'POST',
                headers: {
                    'api-key': configs.BREVO_API_KEY,
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    sender: {
                        name: configs.BREVO_SENDER_NAME,
                        email: configs.BREVO_EMAIL,
                    },
                    to: [{ email: to }],
                    subject,
                    htmlContent,
                    textContent,
                }),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || 'Email sending failed'
            );
        }

        return data;

    } catch (error) {
        console.error('Brevo Email Error:', error.message);
        throw error;
    }
};

// Send registration OTP email
export const sendOTPEmail = async (email, otp) => {
    return await sendEmail({
        to: email,
        subject: 'NEXTRIDE - Email Verification OTP',

        htmlContent: `
            <div style="font-family: Arial, sans-serif;">
                <h2>Welcome to NEXTRIDE!</h2>

                <p>Use the following OTP to verify your email address:</p>

                <h1 style="letter-spacing: 5px;">${otp}</h1>

                <p>This OTP is valid for 5 minutes.</p>

                <p>Do not share this OTP with anyone.</p>

                <p>Regards,<br>NEXTRIDE Team</p>
            </div>
        `,

        textContent: `
            Welcome to NEXTRIDE!

            Your email verification OTP is: ${otp}

            This OTP is valid for 5 minutes.
            Do not share this OTP with anyone.
        `,
    });
};
