"use server";
import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { getTaskById, getUserNameById } from "@/lib/tasks";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiBook,
  FiUser,
} from "react-icons/fi";
import Link from "next/link";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const taskId = Number(id);

  const task = await getTaskById(taskId);

  if (!task) {
    return NotFound();
  }

  // Fetch user names
  const createdForName = task.created_for
    ? await getUserNameById(Number(task.created_for))
    : null;
  const createdByName = task.created_by
    ? await getUserNameById(task.created_by)
    : null;

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Link
              href="/tasks"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Tasks
            </Link>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                    {task.title}
                  </h1>
                  <p className="text-gray-600 flex items-center gap-2">
                    <FiBook className="w-4 h-4" /> ID: {task.id}
                  </p>
                </div>
                <div>
                  {task.is_complete ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-medium">
                      <FiCheckCircle className="w-4 h-4" /> Completed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 text-yellow-700 rounded-full text-sm font-medium">
                      <FiXCircle className="w-4 h-4" /> Pending
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card title="Task Information">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    <Field
                      label="Title"
                      value={task.title}
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Created By Type"
                      value={task.created_by_type}
                      icon={<FiUser className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Created For"
                      value={
                        createdForName
                          ? `${createdForName} (${task.created_for})`
                          : task.created_for
                      }
                      icon={<FiUser className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Created By"
                      value={
                        createdByName
                          ? `${createdByName} (${task.created_by})`
                          : task.created_by
                      }
                      icon={<FiUser className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Milestone"
                      value={task.milestone || "—"}
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Task Description"
                      value={task.task_description || "—"}
                      className="col-span-2"
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Goal Description"
                      value={task.goal_description || "—"}
                      className="col-span-2"
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                </Card>

                <Card title="Dates">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    <Field
                      label="Start Date"
                      value={
                        task.start_date ? formatDate(task.start_date) : "—"
                      }
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="End Date"
                      value={task.end_date ? formatDate(task.end_date) : "—"}
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Due Date"
                      value={task.due_date ? formatDate(task.due_date) : "—"}
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                </Card>
              </div>

              <div className="space-y-6">
                <Card title="Task Details">
                  <div className="space-y-5">
                    <Field
                      label="Status"
                      value={task.is_complete ? "Completed" : "Pending"}
                      icon={<FiCheckCircle className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Created"
                      value={formatDate(task.created_datetime)}
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Updated"
                      value={formatDate(task.updated_datetime)}
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Completed At"
                      value={
                        task.completed_datetime
                          ? formatDate(task.completed_datetime)
                          : "—"
                      }
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Task ID"
                      value={`T-${task.id}`}
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// Components
function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-base font-semibold text-gray-900 mb-5">{title}</h2>
      {children}
    </div>
  );
}

function Field({
  label,
  value,
  className = "",
  icon,
}: {
  label: string;
  value?: string | number | null;
  className?: string;
  icon?: React.ReactElement;
}) {
  const displayValue = value ?? "—";
  return (
    <div className={className}>
      <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-2">
        {icon && <span className="text-gray-400">{icon}</span>}
        <span>{label}</span>
      </p>
      <p className="text-sm text-gray-900">{displayValue}</p>
    </div>
  );
}

// Helpers
function formatDate(dateStr?: string | null) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "Invalid date";
  }
}

function NotFound() {
  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiUser className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Task Not Found
            </h2>
            <p className="text-gray-600 mb-6">
              Invalid task ID or task not found.
            </p>
            <Link
              href="/tasks"
              className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Tasks
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
