import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../auth/middleware.js";

export const projectsRouter = Router();
projectsRouter.use(requireAuth);

const projectSchema = z.object({
  name: z.string().min(1),
  color: z.string().optional(),
});

projectsRouter.get("/", async (req, res) => {
  const projects = await prisma.project.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: "asc" },
  });
  return res.json(projects);
});

projectsRouter.post("/", async (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: parsed.error.issues[0].message });
  }
  const project = await prisma.project.create({
    data: { ...parsed.data, userId: req.userId! },
  });
  return res.status(201).json(project);
});

projectsRouter.delete("/:id", async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project || project.userId !== req.userId!) {
    return res.status(404).json({ error: "Projeto não encontrado" });
  }
  await prisma.project.delete({ where: { id: req.params.id } });
  return res.status(204).end();
});
