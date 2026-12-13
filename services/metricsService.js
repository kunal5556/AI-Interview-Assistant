const { spawn } = require("child_process");
const path = require("path");
const { config } = require("../config");

const scriptPath = path.join(__dirname, "..", "python", "answer_metrics.py");

const calculateAnswerMetrics = (answers) => {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn(config.pythonCommand, [scriptPath]);
    let output = "";
    let errorOutput = "";

    pythonProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on("error", reject);
    pythonProcess.stdin.on("error", reject);

    pythonProcess.on("close", (exitCode) => {
      if (exitCode !== 0) {
        reject(new Error(errorOutput || `Python exited with code ${exitCode}`));
        return;
      }

      try {
        resolve(JSON.parse(output));
      } catch {
        reject(new Error("The Python metrics script returned invalid JSON."));
      }
    });

    pythonProcess.stdin.end(JSON.stringify(answers));
  });
};

module.exports = { calculateAnswerMetrics };
