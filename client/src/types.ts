export type Priority = "LOW" | "MEDIUM" | "HIGH";
export type Status = "TODO" | "DOING" | "DONE";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  dueDate: string | null;
  tags: string[];
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface User {
  id: string;
  email: string;
}

export const STATUS_LABELS: Record<Status, string> = {
  TODO: "A fazer",
  DOING: "Em andamento",
  DONE: "Concluído",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-amber-100 text-amber-700",
  HIGH: "bg-red-100 text-red-700",
};
