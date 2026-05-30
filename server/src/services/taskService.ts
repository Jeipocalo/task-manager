import type { PrismaClient, Priority, Status } from "@prisma/client";

export interface TaskInput {
  title: string;
  description?: string | null;
  status?: Status;
  priority?: Priority;
  dueDate?: string | null;
  tags?: string[];
  projectId?: string | null;
}

export interface TaskFilters {
  status?: Status;
  priority?: Priority;
  projectId?: string;
  tag?: string;
}

export class TaskError extends Error {
  constructor(
    message: string,
    public status = 400
  ) {
    super(message);
  }
}

/**
 * Task use-cases scoped to a user. Prisma is injected for testability.
 * Soft-delete: rows keep a `deletedAt` and are filtered out of reads.
 */
export function createTaskService(prisma: PrismaClient) {
  function list(userId: string, filters: TaskFilters = {}) {
    return prisma.task.findMany({
      where: {
        userId,
        deletedAt: null,
        status: filters.status,
        priority: filters.priority,
        projectId: filters.projectId,
        tags: filters.tag ? { has: filters.tag } : undefined,
      },
      orderBy: [{ status: "asc" }, { position: "asc" }, { createdAt: "desc" }],
    });
  }

  function create(userId: string, input: TaskInput) {
    return prisma.task.create({
      data: {
        userId,
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? "TODO",
        priority: input.priority ?? "MEDIUM",
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        tags: input.tags ?? [],
        projectId: input.projectId ?? null,
      },
    });
  }

  async function update(userId: string, id: string, input: Partial<TaskInput>) {
    await assertOwned(userId, id);
    return prisma.task.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        dueDate:
          input.dueDate === undefined
            ? undefined
            : input.dueDate
              ? new Date(input.dueDate)
              : null,
        tags: input.tags,
        projectId: input.projectId,
      },
    });
  }

  async function softDelete(userId: string, id: string) {
    await assertOwned(userId, id);
    return prisma.task.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async function assertOwned(userId: string, id: string) {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.deletedAt) throw new TaskError("Tarefa não encontrada", 404);
    if (task.userId !== userId) throw new TaskError("Sem permissão", 403);
    return task;
  }

  return { list, create, update, softDelete, assertOwned };
}
