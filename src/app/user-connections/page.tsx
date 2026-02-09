import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import DataTable from "@/components/DataTable";
import { getUserConnections, getUserNameById } from "@/lib/user-connections";
import { FiLink, FiPlus, FiEye, FiCheck, FiClock } from "react-icons/fi";
import Link from "next/link";

export default async function UserConnectionsPage() {
  const raw = await getUserConnections(200);

  // Fetch user names for all unique user IDs
  const userIds = new Set<number>();
  raw.forEach((conn) => {
    userIds.add(conn.sent_to);
    userIds.add(conn.sent_by);
  });

  const userNameCache: Record<number, string> = {};
  for (const userId of Array.from(userIds)) {
    userNameCache[userId] = await getUserNameById(userId);
  }

  const rows = raw.map((conn) => ({
    sent_to: `${userNameCache[conn.sent_to]} (${conn.sent_to})`,
    sent_by: `${userNameCache[conn.sent_by]} (${conn.sent_by})`,
    is_accepted:
      conn.is_accepted === 1 ? (
        <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
          <FiCheck size={14} />
          Accepted
        </span>
      ) : (
        <span className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">
          <FiClock size={14} />
          Pending
        </span>
      ),
    created_datetime: conn.created_datetime
      ? new Date(conn.created_datetime).toISOString().slice(0, 10)
      : "-",
    view: (
      <a
        href={`/user-connections/${conn.sent_to}-${conn.sent_by}`}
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
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-100">
                <FiLink size={24} className="text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  User Connections
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                  Manage user connections and invitations
                </p>
              </div>
            </div>
          </div>

          {rows.length > 0 ? (
            <DataTable
              title="User Connections"
              columns={[
                { key: "sent_to", header: "Sent To" },
                { key: "sent_by", header: "Sent By" },
                { key: "is_accepted", header: "Status" },
                { key: "created_datetime", header: "Created" },
                { key: "view", header: "Action" },
              ]}
              rows={rows}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No connections found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
