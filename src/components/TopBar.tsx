import React from "react";
import { FiSearch, FiBell, FiSettings, FiChevronDown } from "react-icons/fi";

export default function TopBar() {
  return (
    <div className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-gray-600 text-sm mt-1">Welcome back, Admin User</p>
      </div>

      <div className="flex items-center gap-6">
        {/* Search Bar */}
        <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg hover:bg-gray-200 transition">
          <FiSearch size={18} className="text-gray-600" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent text-sm focus:outline-none w-40 text-gray-700"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-gray-100 rounded-lg transition group">
          <FiBell
            size={20}
            className="text-gray-600 group-hover:text-gray-900"
          />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* Settings */}
        <button className="p-2 hover:bg-gray-100 rounded-lg transition group">
          <FiSettings
            size={20}
            className="text-gray-600 group-hover:text-gray-900"
          />
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-300"></div>

        {/* Profile Dropdown */}
        <button className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-lg transition">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold">
            A
          </div>
          <span className="text-sm font-medium text-gray-700">Admin</span>
          <FiChevronDown size={16} className="text-gray-600" />
        </button>
      </div>
    </div>
  );
}
