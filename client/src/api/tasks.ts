import { api } from "./client";
import type { Task, Project, Priority, Status } from "../types";

export interface TaskFilters {
  status?: Status;
  priority?: Priority;
  projectId?: string;
  tag?: string;
}

export function listTasks(filters: TaskFilters = {}) {
  const qs = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v) qs.set(k, v);
  });
  const suffix = qs.toString() ? `?${qs}` : "";
  return api<Task[]>(`/tasks${suffix}`);
}

export function createTask(input: Partial<Task>) {
  return api<Task>("/tasks", { method: "POST", body: JSON.stringify(input) });
}

export function updateTask(id: string, input: Partial<Task>) {
  return api<Task>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteTask(id: string) {
  return api<void>(`/tasks/${id}`, { method: "DELETE" });
}

export function listProjects() {
  return api<Project[]>("/projects");
}

export function createProject(name: string, color?: string) {
  return api<Project>("/projects", {
    method: "POST",
    body: JSON.stringify({ name, color }),
  });
}
