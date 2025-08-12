import { Router } from "express";
import { query } from "../db.js";
import type { User, NewUser, UpdateUser } from "./type.js";

const router = Router();

// GET /users - list users
router.get("/", async (_req, res, next) => {
  try {
    const { rows } = await query<User>("SELECT * FROM users ORDER BY id DESC");
    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// GET /users/:id - get one
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { rows } = await query<User>("SELECT * FROM users WHERE id = $1", [
      id,
    ]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (e) {
    next(e);
  }
});

// POST /users - create
router.post("/", async (req, res, next) => {
  try {
    const body: NewUser = req.body;
    if (!body?.name || !body?.email) {
      return res.status(400).json({ error: "name and email are required" });
    }
    const { rows } = await query<User>(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
      [body.name, body.email]
    );
    res.status(201).json(rows[0]);
  } catch (e: any) {
    // Handle duplicate email nicely
    if (e?.code === "23505") {
      return res.status(409).json({ error: "Email already exists" });
    }
    next(e);
  }
});

// PUT /users/:id - update (partial)
router.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body: UpdateUser = req.body;

    // Build dynamic update
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (body.name !== undefined) {
      fields.push(`name = $${idx++}`);
      values.push(body.name);
    }
    if (body.email !== undefined) {
      fields.push(`email = $${idx++}`);
      values.push(body.email);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: "Nothing to update" });
    }

    values.push(id);
    const sql = `UPDATE users SET ${fields.join(
      ", "
    )} WHERE id = $${idx} RETURNING *`;
    const { rows } = await query<User>(sql, values);

    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (e: any) {
    if (e?.code === "23505") {
      return res.status(409).json({ error: "Email already exists" });
    }
    next(e);
  }
});

// DELETE /users/:id - delete
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { rowCount } = await query("DELETE FROM users WHERE id = $1", [id]);
    if (rowCount === 0) return res.status(404).json({ error: "Not found" });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default router;
