/**
 * Dev launcher: find free ports for backend, landing, admin, student and run all with correct env.
 * Usage: from repo root: node scripts/dev-with-ports.cjs
 * Or: npm run dev:auto (add to package.json)
 */
const net = require("net");
const { spawn } = require("child_process");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function findFreePort(start) {
  return new Promise((resolve) => {
    function tryPort(p) {
      const s = net.createServer();
      s.once("listening", () => {
        const port = s.address().port;
        s.close(() => resolve(port));
      });
      s.once("error", (err) => {
        if (err.code === "EADDRINUSE") tryPort(p + 1);
        else resolve(start);
      });
      s.listen(p, "127.0.0.1");
    }
    tryPort(start);
  });
}

async function main() {
  console.log("Finding free ports...");
  const [backendPort, adminPort, studentPort, landingPort] = await Promise.all([
    findFreePort(8000),
    findFreePort(5174),
    findFreePort(5175),
    findFreePort(5176),
  ]);

  const apiUrl = `http://localhost:${backendPort}`;
  const studentAppUrl = `http://localhost:${studentPort}`;

  console.log("Ports:", { backend: backendPort, admin: adminPort, student: studentPort, landing: landingPort });
  console.log("Backend:", apiUrl);
  console.log("Student app:", studentAppUrl);
  console.log("Landing: http://localhost:" + landingPort);
  console.log("Admin: http://localhost:" + adminPort);

  const backendEnv = {
    ...process.env,
    API_PORT: String(backendPort),
    API_BASE_URL: apiUrl,
    STUDENT_APP_URL: studentAppUrl,
  };

  const landingEnv = {
    ...process.env,
    PORT: String(landingPort),
    VITE_API_URL: apiUrl,
    VITE_STUDENT_APP_URL: studentAppUrl,
  };

  const adminEnv = {
    ...process.env,
    PORT: String(adminPort),
    VITE_API_URL: apiUrl,
  };

  const studentEnv = {
    ...process.env,
    PORT: String(studentPort),
    VITE_API_URL: apiUrl,
  };

  const isWin = process.platform === "win32";
  const backend = spawn(
    isWin ? "python" : "python3",
    ["run.py"],
    { cwd: path.join(ROOT, "vignanCRM-main", "vignanCRM-main"), env: backendEnv, stdio: "inherit", shell: isWin }
  );
  const landing = spawn("npm", ["run", "dev"], {
    cwd: path.join(ROOT, "vignan_LandingPage", "vignan_LandingPage", "vignan-admissions-landing"),
    env: landingEnv,
    stdio: "inherit",
    shell: true,
  });
  const admin = spawn("npm", ["run", "dev"], {
    cwd: path.join(ROOT, "vignanCRM-main", "vignanCRM-main", "frontend", "admin-app"),
    env: adminEnv,
    stdio: "inherit",
    shell: true,
  });
  const student = spawn("npm", ["run", "dev"], {
    cwd: path.join(ROOT, "vignanCRM-main", "vignanCRM-main", "frontend", "student-app"),
    env: studentEnv,
    stdio: "inherit",
    shell: true,
  });

  [backend, landing, admin, student].forEach((p) => {
    p.on("error", (err) => console.error(err));
    p.on("exit", (code) => code != null && code !== 0 && process.exit(code));
  });

  process.on("SIGINT", () => {
    [backend, landing, admin, student].forEach((p) => p.kill("SIGINT"));
    process.exit(0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
