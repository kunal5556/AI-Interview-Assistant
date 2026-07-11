require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const indexRoutes = require("./routes/indexRoutes");
const interviewRoutes = require("./routes/interviewRoutes");

const app = express();
const port = process.env.PORT || 3000;
const mongoUri =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ai_interview_assistant";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use("/", indexRoutes);
app.use("/interview", interviewRoutes);

mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
