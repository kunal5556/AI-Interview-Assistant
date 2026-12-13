const createError = require("../utils/createError");

const errorTitles = {
  404: "Page not found",
  429: "Too many requests"
};

const notFound = (req, res, next) => {
  next(createError(404, "The page you are looking for does not exist."));
};

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const status = error.status || 500;

  if (status === 500) {
    console.error(error);
  }

  const message = status === 500 ? "Something went wrong on our side. Please try again." : error.message;

  if (req.accepts(["html", "json"]) === "json") {
    return res.status(status).json({ message });
  }

  const title = errorTitles[status] || "Something went wrong";
  res.status(status).render("error", { title, status, message });
};

module.exports = { notFound, errorHandler };
