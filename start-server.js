const DashboardServer = require("./main/dashboard-server");

console.log("Starting Dashboard WebSocket Server...");

const server = new DashboardServer(18574);

process.on("SIGINT", () => {
  console.log("\nShutting down server...");
  server.stop();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\nShutting down server...");
  server.stop();
  process.exit(0);
});

try {
  server.start();
  console.log("Dashboard WebSocket Server is running!");
  console.log("Press Ctrl+C to stop the server");
} catch (error) {
  console.error("Failed to start server:", error.message);
  if (error.code === "EADDRINUSE") {
    console.log(
      "Port 18574 is already in use. Please stop the existing process first."
    );
  }
  process.exit(1);
}
