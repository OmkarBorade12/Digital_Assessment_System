const express = require("express");
const cors = require("cors");
const app = express();
const db = require("./models");

// Middleware
app.use(cors()); // Allow all CORS for now to make dev easy
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database Synchronization
// In production, you might want to use migrations instead of sync
db.sequelize.sync({ alter: true })
    .then(() => {
        console.log("Synced db.");
        // Initial data seed if needed (check db.js logic)
        // seedRoles();
    })
    .catch((err) => {
        console.log("Failed to sync db: " + err.message);
    });

// Simple Route
app.get("/", (req, res) => {
    res.json({ message: "Welcome to Digital Assessment System API." });
});

// Routes
// We will import routes here later
require("./routes/auth.routes")(app);
require("./routes/class.routes")(app);
require("./routes/user.routes")(app);
require("./routes/exam.routes")(app);
require("./routes/question.routes")(app);
require("./routes/result.routes")(app);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});
