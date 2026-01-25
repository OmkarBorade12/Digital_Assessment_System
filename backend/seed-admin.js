const db = require("./models");
const User = db.user;
const bcrypt = require("bcryptjs");

async function seedAdmin() {
    try {
        const adminEmail = "admin@eduassess.com";
        const existingAdmin = await User.findOne({ where: { email: adminEmail } });

        if (existingAdmin) {
            console.log("Admin user already exists.");
        } else {
            await User.create({
                name: "System Administrator",
                email: adminEmail,
                password: bcrypt.hashSync("admin", 8), // Default password 'admin'
                role: "admin",
                status: "active"
            });
            console.log("Admin user created successfully.");
        }
    } catch (error) {
        console.error("Seeding Error:", error);
    }
}

seedAdmin();
