const mongoose = require("mongoose");

const connectDB = async () => {
    const uri = process.env.MONGODB_URI;

    if (!uri || !uri.trim()) {
        console.error("❌ Fatal Error: MONGODB_URI environment variable is missing.");
        console.error("   Set MONGODB_URI in server/.env (local) or in your Render Web Service environment variables.");
        process.exit(1);
    }

    try {
        const conn = await mongoose.connect(uri);
        console.log(`✅ MongoDB Connected: ${conn.connection.host} (Database: ${conn.connection.name})`);
        return conn;
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        if (process.env.NODE_ENV === "production") {
            process.exit(1);
        }
        throw error;
    }
};

module.exports = connectDB;
