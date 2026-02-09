import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import DataTable from "@/components/DataTable";
import { getArticles } from "@/lib/articles";
import { FiFileText, FiPlus, FiEdit2 } from "react-icons/fi";
import Link from "next/link";

export default async function ArticlesPage() {
  const raw = await getArticles(200);
  const rows = raw.map((a: any) => ({
    id: a.id,
    title: a.title,
    description: a.description ? String(a.description).slice(0, 80) : "-",
    created_datetime: a.created_datetime
      ? new Date(a.created_datetime).toISOString().slice(0, 10)
      : "-",
    updated_datetime: a.updated_datetime
      ? new Date(a.updated_datetime).toISOString().slice(0, 10)
      : "-",
    view: (
      <a
        href={`/masters/articles/${a.id}`}
        className="inline-flex items-center gap-2 px-3 py-2 bg-amber-50 text-amber-600 hover:bg-amber-100 text-xs font-semibold rounded-lg transition-colors"
      >
        <FiEdit2 size={16} />
        Edit
      </a>
    ),
  }));

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <div className="flex-1 p-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiFileText /> Articles
            </h2>
            <Link
              href="/masters/articles/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors"
            >
              <FiPlus size={18} />
              Add New
            </Link>
          </div>
          <DataTable
            title="Articles"
            columns={[
              { key: "id", header: "ID" },
              { key: "title", header: "Title" },
              { key: "description", header: "Description" },
              { key: "created_datetime", header: "Created" },
              { key: "updated_datetime", header: "Updated" },
              { key: "view", header: "Action" },
            ]}
            rows={rows}
          />
        </div>
      </div>
    </div>
  );
}
