require("dotenv").config();

const express = require("express");
const session = require("express-session");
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

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "ai_interview_assistant_secret",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
  })
);
app.use(express.static(path.join(__dirname, "public")));
app.use("/", indexRoutes);
app.use("/interview", interviewRoutes);

mongoose.set("bufferCommands", false);

mongoose
  .connect(mongoUri, { serverSelectionTimeoutMS: 2000 })
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch(() => {
    console.log("MongoDB unavailable: Running with in-memory storage fallback");
  });

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
