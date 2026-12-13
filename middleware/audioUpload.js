const multer = require("multer");
const createError = require("../utils/createError");

const MAX_AUDIO_SIZE_MB = 10;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AUDIO_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith("audio/")) {
      callback(null, true);
    } else {
      callback(createError(400, "Only audio recordings can be uploaded."));
    }
  }
}).single("audio");

const audioUpload = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? `The recording is larger than ${MAX_AUDIO_SIZE_MB} MB. Please give a shorter answer.`
          : "The recording could not be uploaded. Please try again.";
      return next(createError(400, message));
    }

    next(error);
  });
};

module.exports = audioUpload;
