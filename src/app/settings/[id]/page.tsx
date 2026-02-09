import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { getSettingById } from "@/lib/settings";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiBook,
  FiUser,
} from "react-icons/fi";
import Link from "next/link";

export default async function SettingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const settingId = Number(id);

  const setting = await getSettingById(settingId);

  if (!setting) {
    return NotFound();
  }

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Link
              href="/settings"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Settings
            </Link>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                    {setting.key}
                  </h1>
                  <p className="text-gray-600 flex items-center gap-2">
                    <FiBook className="w-4 h-4" /> ID: {setting.id}
                  </p>
                </div>
                <div>
                  {setting.is_active ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-medium">
                      <FiCheckCircle className="w-4 h-4" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      <FiXCircle className="w-4 h-4" /> Inactive
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card title="Setting Information">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    <Field
                      label="Key"
                      value={setting.key}
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Status"
                      value={setting.is_active ? "Active" : "Inactive"}
                      icon={<FiCheckCircle className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Value"
                      value={setting.value || "—"}
                      className="col-span-2"
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                </Card>
              </div>

              <div className="space-y-6">
                <Card title="Setting Details">
                  <div className="space-y-5">
                    <Field
                      label="Setting ID"
                      value={`S-${setting.id}`}
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Created"
                      value={formatDate(setting.created_datetime)}
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Updated"
                      value={formatDate(setting.updated_datetime)}
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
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
              <FiBook className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Setting Not Found
            </h2>
            <p className="text-gray-600 mb-6">
              Invalid setting ID or setting not found.
            </p>
            <Link
              href="/settings"
              className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Settings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
