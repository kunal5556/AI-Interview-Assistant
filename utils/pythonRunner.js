const { spawn } = require("child_process");
const path = require("path");

const runPythonMetrics = (answer) => {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, "..", "python_modules", "metrics.py");
    const pythonProcess = spawn("python", [scriptPath]);
    let output = "";
    let errorOutput = "";

    pythonProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on("error", (error) => {
      reject(error);
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(errorOutput || "Python metrics script failed."));
        return;
      }

      try {
        resolve(JSON.parse(output));
      } catch {
        reject(new Error("Python metrics script returned invalid data."));
      }
    });

    pythonProcess.stdin.write(String(answer));
    pythonProcess.stdin.end();
  });
};

module.exports = { runPythonMetrics };
