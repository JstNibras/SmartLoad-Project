import "dotenv/config";

import app from "./app/app.js";

const PORT = Number(process.env.PORT ?? 4000);

const server = app.listen(PORT, () => {
  console.log(
    `SmartLoad API running on http://localhost:${PORT}`,
  );
});

server.on("error", (error) => {
  console.error("Server startup error:", error);
  process.exit(1);
});