import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import DataTable from "@/components/DataTable";
import { getScholarships } from "@/lib/scholarships";
import {
  getStates,
  getEasyApplies,
  getUnderrepresentedIdentities,
} from "@/lib/masters";
import { FiAward, FiPlus, FiEdit2 } from "react-icons/fi";
import Link from "next/link";

function parseIds(idsString: string): number[] {
  if (!idsString) return [];
  try {
    if (typeof idsString === "string" && idsString.startsWith("[")) {
      return JSON.parse(idsString);
    }
    return idsString
      .split(",")
      .map((id) => Number(id.trim()))
      .filter((id) => !isNaN(id));
  } catch {
    return [];
  }
}

function getNames(ids: number[], masterData: any[]): string {
  return ids
    .map((id) => {
      const item = masterData.find((m) => m.id === id);
      return item ? item.name : `ID: ${id}`;
    })
    .join(", ");
}

export default async function ScholarshipsPage() {
  const raw = await getScholarships(200);
  const statesData = await getStates(500);
  const easyApplesData = await getEasyApplies(500);
  const underrepData = await getUnderrepresentedIdentities(500);

  const stateMap = statesData.map((s: any) => ({ id: s.id, name: s.name }));
  const easyApplyMap = easyApplesData.map((e: any) => ({
    id: e.id,
    name: e.name,
  }));
  const underrepMap = underrepData.map((u: any) => ({
    id: u.id,
    name: u.name,
  }));

  const rows = raw.map((s: any) => {
    const stateIds = parseIds(s.state_ids);
    const easyApplyIds = parseIds(s.easy_apply_ids);
    const underrepIds = parseIds(s.underrepresented_identities_ids);

    return {
      id: s.id,
      name: s.name,
      awarded_amount: s.awarded_amount != null ? `$${s.awarded_amount}` : "-",
      available_from: s.available_from
        ? new Date(s.available_from).toISOString().slice(0, 10)
        : "-",
      closing_date: s.closing_date
        ? new Date(s.closing_date).toISOString().slice(0, 10)
        : "-",
      states: getNames(stateIds, stateMap) || "-",
      easy_apply: getNames(easyApplyIds, easyApplyMap) || "-",
      is_active: s.is_active ? "Yes" : "No",
      view: (
        <a
          href={`/masters/scholarships/${s.id}`}
          className="inline-flex items-center gap-2 px-3 py-2 bg-amber-50 text-amber-600 hover:bg-amber-100 text-xs font-semibold rounded-lg transition-colors"
        >
          <FiEdit2 size={16} />
          Edit
        </a>
      ),
    };
  });

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <div className="flex-1 p-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiAward /> Scholarships
            </h2>
            <Link
              href="/masters/scholarships/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors"
            >
              <FiPlus size={18} />
              Add New
            </Link>
          </div>
          <DataTable
            title="Scholarships"
            columns={[
              { key: "id", header: "ID" },
              { key: "name", header: "Name" },
              { key: "awarded_amount", header: "Amount" },
              { key: "available_from", header: "From" },
              { key: "closing_date", header: "Closing" },
              { key: "states", header: "States" },
              { key: "easy_apply", header: "Easy Apply" },
              { key: "is_active", header: "Active" },
              { key: "view", header: "Action" },
            ]}
            rows={rows}
          />
        </div>
      </div>
    </div>
  );
}
