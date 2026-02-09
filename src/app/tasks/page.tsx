import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import DataTable from "@/components/DataTable";
import { getTasks, getUserNameById } from "@/lib/tasks";
import { FiCheckSquare, FiEye } from "react-icons/fi";

export default async function TaskListPage() {
  const tasks = await getTasks(100);

  // Fetch user names for created_by and created_for IDs
  const userNames: { [key: number]: string } = {};
  for (const task of tasks) {
    if (task.created_by && !userNames[task.created_by]) {
      const name = await getUserNameById(task.created_by);
      userNames[task.created_by] = name || `User ${task.created_by}`;
    }
    const createdForId = Number(task.created_for);
    if (!isNaN(createdForId) && !userNames[createdForId]) {
      const name = await getUserNameById(createdForId);
      userNames[createdForId] = name || `User ${createdForId}`;
    }
  }

  const rows = tasks.map((task) => ({
    id: task.id,
    title: task.title,
    created_for: (() => {
      const createdForId = Number(task.created_for);
      if (!isNaN(createdForId) && userNames[createdForId]) {
        return `${userNames[createdForId]} (${createdForId})`;
      }
      return task.created_for;
    })(),
    created_by: `${userNames[task.created_by]} (${task.created_by})`,
    milestone: task.milestone || "-",
    due_date: task.due_date
      ? new Date(task.due_date).toISOString().slice(0, 10)
      : "-",
    status: task.is_complete ? (
      <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
        Complete
      </span>
    ) : (
      <span className="inline-flex items-center px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">
        Pending
      </span>
    ),
    view: (
      <a
        href={`/tasks/${task.id}`}
        className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-semibold rounded-lg transition-colors"
      >
        <FiEye size={16} />
        View
      </a>
    ),
  }));

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <div className="flex-1 p-8">
          <div className="flex items-center mb-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiCheckSquare /> Tasks
            </h2>
          </div>
          <DataTable
            title="Tasks"
            columns={[
              { key: "id", header: "ID" },
              { key: "title", header: "Title" },
              { key: "created_for", header: "Created For" },
              { key: "created_by", header: "Created By" },
              { key: "milestone", header: "Milestone" },
              { key: "due_date", header: "Due Date" },
              { key: "status", header: "Status" },
              { key: "view", header: "Action" },
            ]}
            rows={rows}
          />
        </div>
      </div>
    </div>
  );
}
