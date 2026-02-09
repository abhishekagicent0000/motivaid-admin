import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import DataTable from "@/components/DataTable";
import { getColleges } from "@/lib/masters";
import { FiHome, FiPlus, FiEdit2 } from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";

export default async function CollegePage() {
  const raw = await getColleges(200);
  const rows = raw.map((college: any) => ({
    id: college.id,
    logo: college.logo ? (
      <div className="w-10 h-10 relative">
        <img
          src={college.logo}
          alt={college.name}
          className="w-full h-full object-cover rounded"
        />
      </div>
    ) : (
      <div className="w-10 h-10 bg-gray-300 rounded flex items-center justify-center text-xs text-gray-600">
        No Logo
      </div>
    ),
    name: college.name,
    location: college.location || "-",
    created_datetime: college.created_datetime
      ? new Date(college.created_datetime).toISOString().slice(0, 10)
      : "-",
    updated_datetime: college.updated_datetime
      ? new Date(college.updated_datetime).toISOString().slice(0, 10)
      : "-",
    view: (
      <a
        href={`/masters/college/${college.id}`}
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
              <FiHome /> Colleges
            </h2>
            <Link
              href="/masters/college/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors"
            >
              <FiPlus size={18} />
              Add New
            </Link>
          </div>
          <DataTable
            title="Colleges"
            columns={[
              { key: "id", header: "ID" },
              { key: "logo", header: "Logo" },
              { key: "name", header: "College Name" },
              { key: "location", header: "Location" },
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
