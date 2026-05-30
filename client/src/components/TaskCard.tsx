import { useDraggable } from "@dnd-kit/core";
import { Pencil, Trash2, Calendar } from "lucide-react";
import type { Task } from "../types";
import { PRIORITY_COLORS, PRIORITY_LABELS } from "../types";

export function TaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border border-slate-200 bg-white p-3 shadow-sm ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          {...listeners}
          {...attributes}
          className="flex-1 cursor-grab text-sm font-medium text-slate-800"
        >
          {task.title}
        </p>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(task)}
            className="text-slate-300 hover:text-brand"
            title="Editar"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="text-slate-300 hover:text-red-500"
            title="Excluir"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{task.description}</p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${PRIORITY_COLORS[task.priority]}`}
        >
          {PRIORITY_LABELS[task.priority]}
        </span>
        {task.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-brand-light px-2 py-0.5 text-[11px] font-medium text-brand-dark"
          >
            #{tag}
          </span>
        ))}
        {task.dueDate && (
          <span className="flex items-center gap-1 text-[11px] text-slate-400">
            <Calendar size={11} />
            {new Date(task.dueDate).toLocaleDateString("pt-BR")}
          </span>
        )}
      </div>
    </div>
  );
}
