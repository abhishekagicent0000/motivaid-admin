"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import toast from "react-hot-toast";
import { FiHome, FiArrowLeft, FiSave } from "react-icons/fi";
import Link from "next/link";

interface School {
  school_id: number;
  school_name: string;
  address: string;
  city: string;
  state: string;
  created_datetime?: string;
  updated_datetime?: string;
}

export default function SchoolDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isNew = id === "new";

  const [item, setItem] = useState<School | null>(null);
  const [schoolName, setSchoolName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew) fetchItem();
  }, [id, isNew]);

  const fetchItem = async () => {
    try {
      const response = await fetch(`/api/masters/school/${id}`);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setItem(data);
      setSchoolName(data.school_name || "");
      setAddress(data.address || "");
      setCity(data.city || "");
      setState(data.state || "");
    } catch (e) {
      console.error(e);
      toast.error("Failed to load details");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!schoolName.trim()) {
      toast.error("School name is required");
      return;
    }
    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const url = isNew ? "/api/masters/school" : `/api/masters/school/${id}`;
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ school_name: schoolName, address, city, state }),
      });
      if (!response.ok) throw new Error("Save failed");
      toast.success(isNew ? "Created" : "Updated");
      router.push("/masters/school");
    } catch (e) {
      console.error(e);
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex bg-gray-50 min-h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <div className="flex-1 p-8 flex items-center justify-center">
            <div className="text-gray-500">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <div className="flex-1 p-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              href="/masters/school"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              <FiArrowLeft size={24} />
            </Link>
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiHome /> {isNew ? "Add School" : "Edit School"}
            </h2>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  School Name *
                </label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State
                  </label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {item && (
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <p className="font-medium">Created</p>
                    <p>
                      {item.created_datetime
                        ? new Date(item.created_datetime).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">Updated</p>
                    <p>
                      {item.updated_datetime
                        ? new Date(item.updated_datetime).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors"
                >
                  <FiSave size={18} />
                  {saving ? "Saving..." : "Save"}
                </button>

                <Link
                  href="/masters/school"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white font-semibold rounded-lg transition-colors"
                >
                  Cancel
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
