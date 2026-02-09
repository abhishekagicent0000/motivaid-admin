import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import DataTable from "@/components/DataTable";
import { getSettings } from "@/lib/settings";
import { FiSettings, FiEye } from "react-icons/fi";

export default async function SettingsListPage() {
  const settings = await getSettings(100);

  const rows = settings.map((setting) => ({
    id: setting.id,
    key: setting.key,
    value:
      setting.value && setting.value.length > 50
        ? setting.value.substring(0, 50) + "..."
        : setting.value || "-",
    is_active: (
      <span
        className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${
          setting.is_active
            ? "bg-green-100 text-green-700"
            : "bg-gray-100 text-gray-700"
        }`}
      >
        {setting.is_active ? "Active" : "Inactive"}
      </span>
    ),
    updated: setting.updated_datetime
      ? new Date(setting.updated_datetime).toISOString().slice(0, 10)
      : "-",
    view: (
      <a
        href={`/settings/${setting.id}`}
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
              <FiSettings /> Settings
            </h2>
          </div>
          <DataTable
            title="Settings"
            columns={[
              { key: "id", header: "ID" },
              { key: "key", header: "Key" },
              { key: "value", header: "Value" },
              { key: "is_active", header: "Status" },
              { key: "updated", header: "Last Updated" },
              { key: "view", header: "Action" },
            ]}
            rows={rows}
          />
        </div>
      </div>
    </div>
  );
}
