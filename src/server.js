require("dotenv").config();

const app = require("./app");

// Only listen when running locally — Vercel handles this in serverless mode
if (process.env.NODE_ENV !== "production") {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
