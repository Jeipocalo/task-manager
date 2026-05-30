import type { Priority, Project } from "../types";
import { PRIORITY_LABELS } from "../types";
import type { TaskFilters } from "../api/tasks";

export function Filters({
  filters,
  projects,
  onChange,
}: {
  filters: TaskFilters;
  projects: Project[];
  onChange: (next: TaskFilters) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={filters.priority ?? ""}
        onChange={(e) =>
          onChange({ ...filters, priority: (e.target.value || undefined) as Priority })
        }
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
      >
        <option value="">Todas prioridades</option>
        {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>

      <select
        value={filters.projectId ?? ""}
        onChange={(e) =>
          onChange({ ...filters, projectId: e.target.value || undefined })
        }
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
      >
        <option value="">Todos projetos</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      <input
        value={filters.tag ?? ""}
        onChange={(e) => onChange({ ...filters, tag: e.target.value || undefined })}
        placeholder="Filtrar por tag..."
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
      />

      {(filters.priority || filters.projectId || filters.tag) && (
        <button
          onClick={() => onChange({})}
          className="text-sm font-medium text-brand"
        >
          Limpar
        </button>
      )}
    </div>
  );
}
