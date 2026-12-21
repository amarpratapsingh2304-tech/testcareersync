const mongoose = require("mongoose");

const connectDB = async () => { 
    try {
        console.log("Currently trying to connect to database...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Database connected successfully");
    } catch (error) {
        console.error("Error connecting to database:", error);
    }
}

module.exports = { connectDB };