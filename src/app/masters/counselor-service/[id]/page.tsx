"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import toast from "react-hot-toast";
import { FiBriefcase, FiArrowLeft, FiSave } from "react-icons/fi";
import Link from "next/link";

interface CounselorService {
  service_id: number;
  service_name: string;
  created_datetime?: string;
  updated_datetime?: string;
}

export default function CounselorServiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isNew = id === "new";

  const [svc, setSvc] = useState<CounselorService | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew) fetchSvc();
  }, [id, isNew]);

  const fetchSvc = async () => {
    try {
      const response = await fetch(`/api/masters/counselor-service/${id}`);
      if (!response.ok) throw new Error("Failed to fetch service");
      const data = await response.json();
      setSvc(data);
      setName(data.service_name);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load service details");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Service name is required");
      return;
    }
    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const url = isNew
        ? "/api/masters/counselor-service"
        : `/api/masters/counselor-service/${id}`;
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service_name: name }),
      });
      if (!response.ok) throw new Error("Save failed");
      toast.success(isNew ? "Created" : "Updated");
      router.push("/masters/counselor-service");
    } catch (e) {
      console.error(e);
      toast.error("Failed to save service");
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
              href="/masters/counselor-service"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              <FiArrowLeft size={24} />
            </Link>
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiBriefcase /> {isNew ? "Add Service" : "Edit Service"}
            </h2>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {svc && (
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <p className="font-medium">Created</p>
                    <p>
                      {svc.created_datetime
                        ? new Date(svc.created_datetime).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">Updated</p>
                    <p>
                      {svc.updated_datetime
                        ? new Date(svc.updated_datetime).toLocaleString()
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
                  href="/masters/counselor-service"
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
