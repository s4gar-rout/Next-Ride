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
            throw new Error(data.message || 'Email sending failed');
        }

        return data;
    } catch (error) {
        console.error('Brevo Email Error:', error.message);
        throw error;
    }
};