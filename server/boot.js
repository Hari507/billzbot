import { exec, spawn } from "node:child_process";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MYSQL_PORT = 3306;
const NODE_SCRIPT = "src/index.js"; // Name of your backend entry file
const PLATFORM = os.platform(); // 'win32' or 'darwin' (mac)
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 1. Function to check if a port is already active
function checkMySQLRunning() {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);

    socket.on("connect", () => {
      socket.destroy();
      resolve(true); // MySQL is already online
    });

    socket.on("error", () => {
      socket.destroy();
      resolve(false); // MySQL is offline
    });

    socket.on("timeout", () => {
      socket.destroy();
      resolve(false);
    });

    socket.connect(MYSQL_PORT, "127.0.0.1");
  });
}

// 2. Command to boot MySQL based on the OS
function startMySQLService() {
  return new Promise((resolve, reject) => {
    console.log("🔄 MySQL is offline. Attempting to start service...");

    let command = "";
    if (PLATFORM === "win32") {
      // Tries typical Windows service names
      command = "net start MySQL80 || net start MySQL";
    } else if (PLATFORM === "darwin") {
      // Homebrew command for Mac
      command = "brew services start mysql";
    } else {
      return reject(new Error("Unsupported Operating System"));
    }

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`❌ Failed to issue MySQL start command: ${stderr}`);
        return reject(error);
      }
      console.log("⚡ MySQL start command broadcasted successfully.");
      resolve();
    });
  });
}

// 3. Keep checking the port until MySQL answers
function waitForMySQL(attempts = 10) {
  return new Promise((resolve, reject) => {
    let count = 0;
    const interval = setInterval(async () => {
      count++;
      console.log(
        `⏳ Waiting for database connection... (Attempt ${count}/${attempts})`,
      );
      const isOnline = await checkMySQLRunning();

      if (isOnline) {
        clearInterval(interval);
        console.log("✅ Database is fully warmed up and responsive!");
        resolve();
      } else if (count >= attempts) {
        clearInterval(interval);
        reject(new Error("MySQL failed to start in the allotted time window."));
      }
    }, 1500); // Check every 1.5 seconds
  });
}

// 4. Start your Node JS Application
function startNodeServer() {
  console.log("🚀 Launching Node.js API environment...");

  // FIX: Force the path of server.js to be absolute and relative to boot.js location
  const serverAbsolutePath = path.join(__dirname, NODE_SCRIPT);

  console.log(`📂 Executing server file at: ${serverAbsolutePath}`);

  // Force spawn to use the central-server directory as its working directory
  const serverProcess = spawn("node", [
    "--env-file-if-exists=.env",
    serverAbsolutePath,
  ], {
    cwd: __dirname, // ◄ CRITICAL: Sets the current working directory to central-server
    stdio: "inherit",
  });

  serverProcess.on("close", (code) => {
    console.log(`Node app shut down with exit code ${code}`);
  });
}
// Main execution lifecycle
async function main() {
  try {
    const isRunning = await checkMySQLRunning();

    if (!isRunning) {
      await startMySQLService();
      await waitForMySQL();
    } else {
      console.log("✅ MySQL is already running. Skipping database boot steps.");
    }

    startNodeServer();
  } catch (err) {
    console.error(`\n💥 CRITICAL RUNTIME ERROR: ${err.message}`);
    console.log("Press any key to close...");
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on("data", process.exit);
  }
}

main();
