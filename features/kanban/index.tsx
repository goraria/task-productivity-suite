import { Suspense } from "react";

import { initialBoard } from "./data";
import { Kanban } from "./components/kanban";

export function KanbanPage() {
  return (
    <div className="min-h-0 flex-1">
      <Suspense fallback={null}>
        <Kanban initialBoard={initialBoard} />
      </Suspense>
    </div>
  );
}
