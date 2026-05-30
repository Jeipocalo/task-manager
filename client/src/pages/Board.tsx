import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { Plus, LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useToast } from "../components/Toast";
import { Column } from "../components/Column";
import { TaskCard } from "../components/TaskCard";
import { TaskDialog, type TaskFormValues } from "../components/TaskDialog";
import { Filters } from "../components/Filters";
import {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  listProjects,
  type TaskFilters,
} from "../api/tasks";
import type { Task, Project, Status } from "../types";

const COLUMNS: Status[] = ["TODO", "DOING", "DONE"];

export function Board() {
  const { user, logout } = useAuth();
  const notify = useToast();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filters, setFilters] = useState<TaskFilters>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | undefined>();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    listProjects().then(setProjects).catch(() => {});
  }, []);

  useEffect(() => {
    listTasks(filters)
      .then(setTasks)
      .catch(() => notify("Erro ao carregar tarefas", "error"));
  }, [filters, notify]);

  const grouped = useMemo(() => {
    const map: Record<Status, Task[]> = { TODO: [], DOING: [], DONE: [] };
    for (const t of tasks) map[t.status].push(t);
    return map;
  }, [tasks]);

  async function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over) return;
    const id = String(active.id);
    const newStatus = over.id as Status;
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === newStatus) return;

    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
    try {
      await updateTask(id, { status: newStatus });
    } catch {
      notify("Erro ao mover tarefa", "error");
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: task.status } : t))
      );
    }
  }

  async function handleSubmit(values: TaskFormValues) {
    const payload: Partial<Task> = {
      title: values.title,
      description: values.description || null,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
      tags: values.tags,
      projectId: values.projectId,
    };
    try {
      if (editing) {
        const updated = await updateTask(editing.id, payload);
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        notify("Tarefa atualizada");
      } else {
        const created = await createTask(payload);
        setTasks((prev) => [created, ...prev]);
        notify("Tarefa criada");
      }
      setDialogOpen(false);
      setEditing(undefined);
    } catch {
      notify("Erro ao salvar tarefa", "error");
    }
  }

  async function handleDelete(task: Task) {
    if (!confirm(`Excluir a tarefa "${task.title}"?`)) return;
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
    try {
      await deleteTask(task.id);
      notify("Tarefa excluída");
    } catch {
      notify("Erro ao excluir", "error");
    }
  }

  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand font-bold text-white">
            T
          </span>
          <h1 className="text-lg font-bold">Task Manager</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-400 sm:inline">{user?.email}</span>
          <button
            onClick={() => logout()}
            className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <LogOut size={16} /> Sair
          </button>
        </div>
      </header>

      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Filters filters={filters} projects={projects} onChange={setFilters} />
          <button
            onClick={() => {
              setEditing(undefined);
              setDialogOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            <Plus size={16} /> Nova tarefa
          </button>
        </div>

        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map((status) => (
              <Column key={status} status={status} count={grouped[status].length}>
                {grouped[status].map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={(t) => {
                      setEditing(t);
                      setDialogOpen(true);
                    }}
                    onDelete={handleDelete}
                  />
                ))}
              </Column>
            ))}
          </div>
        </DndContext>
      </div>

      {dialogOpen && (
        <TaskDialog
          task={editing}
          projects={projects}
          onClose={() => {
            setDialogOpen(false);
            setEditing(undefined);
          }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
