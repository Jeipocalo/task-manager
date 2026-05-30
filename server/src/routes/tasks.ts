import { Router } from "express";
import { prisma } from "../prisma.js";
import { createTaskService, TaskError } from "../services/taskService.js";
import { requireAuth } from "../auth/middleware.js";
import { createTaskSchema, updateTaskSchema } from "../validators.js";
import type { Priority, Status } from "@prisma/client";

const service = createTaskService(prisma);
export const tasksRouter = Router();

tasksRouter.use(requireAuth);

tasksRouter.get("/", async (req, res) => {
  const { status, priority, projectId, tag } = req.query;
  const tasks = await service.list(req.userId!, {
    status: status as Status | undefined,
    priority: priority as Priority | undefined,
    projectId: projectId as string | undefined,
    tag: tag as string | undefined,
  });
  return res.json(tasks);
});

tasksRouter.post("/", async (req, res) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: parsed.error.issues[0].message });
  }
  const task = await service.create(req.userId!, parsed.data);
  return res.status(201).json(task);
});

tasksRouter.patch("/:id", async (req, res) => {
  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: parsed.error.issues[0].message });
  }
  try {
    const task = await service.update(req.userId!, req.params.id, parsed.data);
    return res.json(task);
  } catch (err) {
    if (err instanceof TaskError) return res.status(err.status).json({ error: err.message });
    throw err;
  }
});

tasksRouter.delete("/:id", async (req, res) => {
  try {
    await service.softDelete(req.userId!, req.params.id);
    return res.status(204).end();
  } catch (err) {
    if (err instanceof TaskError) return res.status(err.status).json({ error: err.message });
    throw err;
  }
});
