const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 25,
    secure: false,
    auth: {
        user: "2fd40ec550c378",
        pass: "2598b9e7ef7700",
    },
});

module.exports = {
    sendMail: async (to, url) => {
        const info = await transporter.sendMail({
            from: 'admin@haha.com',
            to: to,
            subject: "RESET PASSWORD REQUEST",
            text: "lick vo day de doi pass",
            html: "lick vo <a href=" + url + ">day</a> de doi pass",
        });
        console.log("Message sent:", info.messageId);
    },
    sendPasswordMail: async (to, username, password) => {
        const info = await transporter.sendMail({
            from: 'admin@haha.com',
            to: to,
            subject: "Welcome - Your Account Password",
            text: `Hello ${username},\n\nYour account has been created successfully!\n\nUsername: ${username}\nPassword: ${password}\n\nPlease login and change your password immediately.\n\nBest regards,\nAdmin`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">Welcome to Our Service!</h2>
                    <p>Hello <strong>${username}</strong>,</p>
                    <p>Your account has been created successfully!</p>
                    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p style="margin: 5px 0;"><strong>Username:</strong> ${username}</p>
                        <p style="margin: 5px 0;"><strong>Password:</strong> <code style="background: #e0e0e0; padding: 2px 8px; border-radius: 4px;">${password}</code></p>
                    </div>
                    <p style="color: #e74c3c;"><strong>Important:</strong> Please login and change your password immediately.</p>
                    <p>Best regards,<br>Admin</p>
                </div>
            `,
        });
        console.log("Password email sent:", info.messageId);
        return info;
    }
}