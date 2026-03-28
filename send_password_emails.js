const mongoose = require('mongoose');
const userModel = require('./schemas/users');
const { sendPasswordMail } = require('./utils/mailHandler');
const { generateRandomPassword } = require('./utils/genPassword');

async function resendPasswordEmails() {
    try {
        await mongoose.connect('mongodb+srv://khanhduylenguyen74_db_user:iIAUjo4Pvt5e2wMm@cluster0.25hvzyf.mongodb.net/?appName=Cluster0');
        console.log("Connected to MongoDB");

        const users = await userModel.find({ isDeleted: false, email: { $exists: true } });
        console.log(`Found ${users.length} users`);

        let successCount = 0;
        let errorCount = 0;

        for (const user of users) {
            try {
                const password = generateRandomPassword(16);
                await sendPasswordMail(user.email, user.username, password);
                console.log(`Email sent to: ${user.email}`);
                successCount++;
                await new Promise(resolve => setTimeout(resolve, 1500));
            } catch (err) {
                console.error(`Error sending to ${user.email}:`, err.message);
                errorCount++;
            }
        }

        console.log(`\n=== Email Summary ===`);
        console.log(`Sent: ${successCount}`);
        console.log(`Errors: ${errorCount}`);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
    }
}

resendPasswordEmails();
