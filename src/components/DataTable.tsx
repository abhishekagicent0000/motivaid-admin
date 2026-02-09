import React from "react";
import { FiMoreHorizontal } from "react-icons/fi";

interface TableColumn {
  key: string;
  header: string;
}

interface TableRow {
  [key: string]: string | number | React.ReactNode;
}

interface DataTableProps {
  title: string;
  columns: TableColumn[];
  rows: TableRow[];
  icon?: React.ReactNode;
}

export default function DataTable({
  title,
  columns,
  rows,
  icon,
}: DataTableProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <div className="flex items-center gap-3">
          {icon && <div className="text-blue-600">{icon}</div>}
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        </div>
        <button className="p-2 hover:bg-gray-100 rounded-lg transition">
          <FiMoreHorizontal size={20} className="text-gray-600" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="text-left py-3 px-6 text-sm font-semibold text-gray-700"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={idx}
                className="border-b border-gray-100 hover:bg-gray-50 transition"
              >
                {columns.map((col) => (
                  <td key={col.key} className="py-4 px-6 text-sm text-gray-700">
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
