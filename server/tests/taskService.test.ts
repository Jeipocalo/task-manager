import { describe, it, expect, vi } from "vitest";
import { createTaskService, TaskError } from "../src/services/taskService.js";

function mockPrisma(tasks: Record<string, unknown>[] = []) {
  return {
    task: {
      findMany: vi.fn(async () => tasks),
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
        id: "t-new",
        ...data,
      })),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => ({
        id: where.id,
        ...data,
      })),
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) =>
        tasks.find((t) => (t as { id: string }).id === where.id) ?? null
      ),
    },
  } as never;
}

describe("taskService.create", () => {
  it("applies defaults for status, priority and tags", async () => {
    const prisma = mockPrisma();
    const service = createTaskService(prisma);
    const task = await service.create("u1", { title: "Estudar" });
    expect(task.status).toBe("TODO");
    expect(task.priority).toBe("MEDIUM");
    expect(task.tags).toEqual([]);
    expect(task.userId).toBe("u1");
  });
});

describe("taskService.softDelete", () => {
  it("sets deletedAt on an owned task", async () => {
    const prisma = mockPrisma([{ id: "t1", userId: "u1", deletedAt: null }]);
    const service = createTaskService(prisma);
    const result = await service.softDelete("u1", "t1");
    expect(result.deletedAt).toBeInstanceOf(Date);
  });

  it("throws 404 for a missing task", async () => {
    const service = createTaskService(mockPrisma());
    await expect(service.softDelete("u1", "nope")).rejects.toMatchObject({ status: 404 });
  });

  it("throws 403 when the task belongs to another user", async () => {
    const prisma = mockPrisma([{ id: "t1", userId: "other", deletedAt: null }]);
    const service = createTaskService(prisma);
    await expect(service.softDelete("u1", "t1")).rejects.toMatchObject({ status: 403 });
  });
});

describe("taskService.update", () => {
  it("rejects updating a non-owned task", async () => {
    const prisma = mockPrisma([{ id: "t1", userId: "other", deletedAt: null }]);
    const service = createTaskService(prisma);
    await expect(service.update("u1", "t1", { title: "x" })).rejects.toBeInstanceOf(
      TaskError
    );
  });
});
