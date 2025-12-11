const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Parses JSON body

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/Tasks", require("./routes/taskRoutes"));

// MongoDB connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/kanban";
    await mongoose.connect(mongoURI);
    console.log("Connected to MongoDB:", mongoURI.includes('mongodb+srv') ? 'Atlas' : 'Local');
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    console.log("Please ensure MongoDB is running or check your connection string");
    process.exit(1);
  }
};

connectDB();

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


