import nodemailer from "nodemailer";

const rawPass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS || "";
const cleanPass = rawPass.replace(/\s+/g, "");

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,

    auth: {
        user: process.env.SMTP_USER,
        pass: cleanPass,
    },
});

export default transporter;