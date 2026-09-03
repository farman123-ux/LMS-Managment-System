import nodemailer from "nodemailer";

export const createEmailTransporter = () => {
    const user = (process.env.SMTP_USER || "").trim();
    const pass = (process.env.SMTP_PASSWORD || process.env.SMTP_PASS || "").replace(/\s+/g, "");
    const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
    const port = Number(process.env.SMTP_PORT) || 587;

    if (!user || !pass) {
        console.warn("⚠️ Warning: SMTP_USER or SMTP_PASS environment variables are missing! Email sending will fail with 535 Bad Credentials.");
    }

    // If host is Gmail, use nodemailer's built-in Gmail service configuration
    if (host.includes("gmail") || user.endsWith("@gmail.com")) {
        return nodemailer.createTransport({
            service: "gmail",
            auth: {
                user,
                pass,
            },
        });
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
            user,
            pass,
        },
    });
};

const transporter = createEmailTransporter();

export default transporter;