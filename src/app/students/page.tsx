import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import DataTable from "@/components/DataTable";
import { getStudents } from "@/lib/db";
import { FiUser, FiEye } from "react-icons/fi";
import { RowDataPacket } from "mysql2/promise";

export default async function StudentsPage() {
  const raw = await getStudents(200);
  const rows = raw.map((s: any) => ({
    id: `U-${s.user_id}`,
    name: `${s.first_name || ""} ${s.last_name || ""}`.trim() || s.email_id,
    email: s.email_id,
    phone: s.phone_number || "-",
    location: [s.city, s.state].filter(Boolean).join(", ") || "-",
    // removed field and academic interests from table view
    status: s.is_blocked ? (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
        Blocked
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
        Active
      </span>
    ),
    joined: s.created_datetime
      ? new Date(s.created_datetime).toISOString().slice(0, 10)
      : "-",
    avatar: s.image_url || null,
    view: (
      <a
        href={`/students/${s.user_id}`}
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
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <FiUser /> Students
          </h2>
          <DataTable
            title="Students"
            columns={[
              { key: "id", header: "User ID" },
              { key: "name", header: "Name" },
              { key: "email", header: "Email" },
              { key: "phone", header: "Phone" },
              { key: "location", header: "Location" },
              { key: "status", header: "Status" },
              { key: "joined", header: "Joined" },
              { key: "view", header: "View" },
            ]}
            rows={rows}
          />
        </div>
      </div>
    </div>
  );
}
