import express from "express";
import { initDb } from "./db.js";
import usersRouter from "./users/routes.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// Health
app.get("/health", (_req, res) => res.json({ ok: true }));

// Users CRUD
app.use("/users", usersRouter);

// Error handler (last)
app.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
);

const port = Number(process.env.PORT) || 3000;

async function main() {
  await initDb();
  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

main().catch((e) => {
  console.error("Failed to start:", e);
  process.exit(1);
});
