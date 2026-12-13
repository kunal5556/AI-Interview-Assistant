const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const { config, isAiConfigured } = require("./config");
const interviewRoutes = require("./routes/interviewRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandlers");
const viewHelpers = require("./utils/viewHelpers");

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
Object.assign(app.locals, viewHelpers);
app.locals.isAiConfigured = isAiConfigured();

if (config.isProduction) {
  app.set("trust proxy", 1);
}

const connectToDatabase = async () => {
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error(`Could not connect to MongoDB: ${error.message}`);
    console.error("Make sure MongoDB is running and MONGODB_URI in .env is correct.");
    process.exit(1);
  }
};

const setUpMiddlewareAndRoutes = () => {
  app.use(express.static(path.join(__dirname, "public")));
  app.use(express.urlencoded({ extended: false }));
  app.use(
    session({
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({ client: mongoose.connection.getClient() }),
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: config.isProduction,
        maxAge: THIRTY_DAYS_MS
      }
    })
  );
  app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    next();
  });

  app.use("/", interviewRoutes);
  app.use(notFound);
  app.use(errorHandler);
};

const startServer = async () => {
  if (!config.sessionSecret) {
    console.error("Missing required setting: SESSION_SECRET");
    console.error("Copy .env.example to .env and fill in the values, then start the server again.");
    process.exit(1);
  }

  if (!isAiConfigured()) {
    console.warn("AI_API_KEY is not set. The app will run, but new interviews and answers need it.");
  }

  await connectToDatabase();
  setUpMiddlewareAndRoutes();

  app.listen(config.port, () => {
    console.log(`Server running at http://localhost:${config.port}`);
  });
};

startServer();
