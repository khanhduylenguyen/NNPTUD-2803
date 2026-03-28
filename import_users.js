const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const bcrypt = require('bcrypt');
const userModel = require('./schemas/users');
const roleModel = require('./schemas/roles');
const { sendPasswordMail } = require('./utils/mailHandler');
const { generateRandomPassword } = require('./utils/genPassword');

async function ensureUserRole() {
    let userRole = await roleModel.findOne({ name: 'user', isDeleted: false });
    if (!userRole) {
        userRole = new roleModel({
            name: 'user',
            description: 'Regular user role'
        });
        await userRole.save();
        console.log("Created 'user' role:", userRole._id);
    } else {
        console.log("Found existing 'user' role:", userRole._id);
    }
    return userRole;
}

async function importUsers() {
    try {
        await mongoose.connect('mongodb+srv://khanhduylenguyen74_db_user:iIAUjo4Pvt5e2wMm@cluster0.25hvzyf.mongodb.net/?appName=Cluster0');
        console.log("Connected to MongoDB");

        const userRole = await ensureUserRole();

        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile('./user.xlsx');
        const worksheet = workbook.getWorksheet(1);

        const users = [];
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber > 1) {
                const usernameCell = row.getCell(1);
                const emailCell = row.getCell(2);
                const username = typeof usernameCell.value === 'object' && usernameCell.value !== null 
                    ? (usernameCell.value.result || usernameCell.value) 
                    : usernameCell.value;
                const email = typeof emailCell.value === 'object' && emailCell.value !== null 
                    ? (emailCell.value.result || '') 
                    : emailCell.value;
                if (username && email) {
                    users.push({ username: String(username), email: String(email) });
                }
            }
        });

        console.log(`Found ${users.length} users to import`);

        let successCount = 0;
        let errorCount = 0;

        for (const user of users) {
            try {
                const existingUser = await userModel.findOne({
                    $or: [{ username: user.username }, { email: user.email }],
                    isDeleted: false
                });

                if (existingUser) {
                    console.log(`User ${user.username} already exists, skipping...`);
                    continue;
                }

                const password = generateRandomPassword(16);
                const salt = bcrypt.genSaltSync(10);
                const hashedPassword = bcrypt.hashSync(password, salt);

                const newUser = new userModel({
                    username: user.username,
                    email: user.email,
                    password: hashedPassword,
                    role: userRole._id,
                    fullName: user.username,
                    avatarUrl: "https://i.sstatic.net/l60Hf.png",
                    status: false,
                    loginCount: 0
                });

                await newUser.save();
                console.log(`Created user: ${user.username}`);

                await sendPasswordMail(user.email, user.username, password);
                console.log(`Password email sent to: ${user.email}`);

                successCount++;
            } catch (err) {
                console.error(`Error creating user ${user.username}:`, err.message);
                errorCount++;
            }
        }

        console.log(`\n=== Import Summary ===`);
        console.log(`Success: ${successCount}`);
        console.log(`Errors: ${errorCount}`);
        console.log(`Total: ${users.length}`);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
    }
}

importUsers();
