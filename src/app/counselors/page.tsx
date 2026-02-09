import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import DataTable from "@/components/DataTable";
import { getCounselors } from "@/lib/db";
import { FiHelpCircle, FiEye } from "react-icons/fi";
import { RowDataPacket } from "mysql2/promise";

export default async function CounselorsPage() {
  const raw = await getCounselors(200);
  const rows = raw.map((c: any) => ({
    id: `U-${c.user_id}`,
    name: `${c.first_name || ""} ${c.last_name || ""}`.trim() || c.email_id,
    email: c.email_id,
    phone: c.phone_number || "-",
    location: [c.city, c.state].filter(Boolean).join(", ") || "-",
    status: c.is_blocked ? (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
        Blocked
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
        Active
      </span>
    ),
    joined: c.created_datetime
      ? new Date(c.created_datetime).toISOString().slice(0, 10)
      : "-",
    avatar: c.image_url || null,
    view: (
      <a
        href={`/counselors/${c.user_id}`}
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
            <FiHelpCircle /> Counselors
          </h2>
          <DataTable
            title="Counselors"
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
