import transporter from "../config/email.js";

const sendEmail = async ({ to, subject, html }) => {
    const fromAddress =
        process.env.EMAIL_FROM ||
        (process.env.SMTP_USER
            ? `"Saylani Bootcamp LMS" <${process.env.SMTP_USER}>`
            : "noreply@saylani.org");

    await transporter.sendMail({
        from: fromAddress,
        to,
        subject,
        html,
    });
};

export default sendEmail;