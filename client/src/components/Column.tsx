import { useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";
import type { Status } from "../types";
import { STATUS_LABELS } from "../types";

export function Column({
  status,
  count,
  children,
}: {
  status: Status;
  count: number;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex w-80 flex-shrink-0 flex-col">
      <div className="mb-2 flex items-center gap-2 px-1">
        <h3 className="text-sm font-semibold text-slate-700">
          {STATUS_LABELS[status]}
        </h3>
        <span className="rounded-full bg-slate-200 px-2 text-xs text-slate-600">
          {count}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={`scrollbar-thin flex min-h-[65vh] flex-col gap-2 rounded-xl border p-2 transition ${
          isOver ? "border-brand bg-brand-light" : "border-slate-200 bg-slate-100/70"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
