import { createEmailTransporter } from "../config/email.js";

const sendEmail = async ({ to, subject, html }) => {
    const fromAddress =
        process.env.EMAIL_FROM ||
        (process.env.SMTP_USER
            ? `"Saylani Bootcamp LMS" <${process.env.SMTP_USER}>`
            : "noreply@saylani.org");

    const transporter = createEmailTransporter();

    try {
        const info = await transporter.sendMail({
            from: fromAddress,
            to,
            subject,
            html,
        });
        console.log(`📧 Email sent successfully to ${to}. MessageId: ${info.messageId}`);
        return info;
    } catch (err) {
        console.error(`❌ Email sending failed to ${to}:`, err.message);
        // In development, also output notice so developers can see why or use the link directly
        console.log(`ℹ️ Email subject: "${subject}". Check SMTP_USER & Google App Password in .env`);
        throw err;
    }
};

export default sendEmail;