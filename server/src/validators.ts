import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "A senha precisa ter ao menos 6 caracteres"),
  name: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const priority = z.enum(["LOW", "MEDIUM", "HIGH"]);
const status = z.enum(["TODO", "DOING", "DONE"]);

export const createTaskSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().nullish(),
  status: status.optional(),
  priority: priority.optional(),
  dueDate: z.string().datetime().nullish(),
  tags: z.array(z.string()).optional(),
  projectId: z.string().uuid().nullish(),
});

export const updateTaskSchema = createTaskSchema.partial();
