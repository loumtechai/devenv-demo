import { Router, type Request, type Response } from "express";
import { v7 as uuidv7 } from "uuid";
import db from "../db.js";
import { todoQueue } from "../queue.js";
import pino from "pino";

const logger = pino({ name: "api" });
const router = Router();

// List all todos
router.get("/todos", async (req: Request, res: Response) => {
  const todos = await db("todos").orderBy("created_at", "desc");
  logger.info({
    msg: "Listed todos",
    count: todos.length,
    traceId: req.traceId,
    spanId: req.spanId,
    service: "api",
  });
  res.json(todos);
});

// Create a todo
router.post("/todos", async (req: Request, res: Response) => {
  const { title } = req.body;
  if (!title || typeof title !== "string") {
    res.status(400).json({ error: "title is required" });
    return;
  }

  const id = `todo-${uuidv7()}`;
  const [todo] = await db("todos").insert({ id, title }).returning("*");

  await todoQueue.add("todo.created", { id: todo.id, title: todo.title });

  logger.info({
    msg: "Todo created",
    todoId: todo.id,
    traceId: req.traceId,
    spanId: req.spanId,
    service: "api",
  });
  res.status(201).json(todo);
});

// Toggle a todo
router.patch("/todos/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const { completed } = req.body;

  const [todo] = await db("todos").where({ id }).update({ completed }).returning("*");
  if (!todo) {
    res.status(404).json({ error: "not found" });
    return;
  }

  logger.info({
    msg: "Todo updated",
    todoId: id,
    completed,
    traceId: req.traceId,
    spanId: req.spanId,
    service: "api",
  });
  res.json(todo);
});

// Delete a todo
router.delete("/todos/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = await db("todos").where({ id }).del();

  if (!deleted) {
    res.status(404).json({ error: "not found" });
    return;
  }

  logger.info({
    msg: "Todo deleted",
    todoId: id,
    traceId: req.traceId,
    spanId: req.spanId,
    service: "api",
  });
  res.status(204).send();
});

export default router;
