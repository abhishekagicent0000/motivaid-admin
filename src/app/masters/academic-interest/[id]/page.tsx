"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import toast from "react-hot-toast";
import { FiBook, FiArrowLeft, FiSave } from "react-icons/fi";
import Link from "next/link";

interface AcademicInterest {
  interest_id: number;
  interest_name: string;
  created_datetime?: string;
  updated_datetime?: string;
}

export default function AcademicInterestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const interestId = params.id as string;
  const isNew = interestId === "new";

  const [interest, setInterest] = useState<AcademicInterest | null>(null);
  const [interestName, setInterestName] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew) {
      fetchInterest();
    }
  }, [interestId, isNew]);

  const fetchInterest = async () => {
    try {
      const response = await fetch(
        `/api/masters/academic-interest/${interestId}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch interest");
      }
      const data = await response.json();
      setInterest(data);
      setInterestName(data.interest_name);
    } catch (error) {
      toast.error("Failed to load interest details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!interestName.trim()) {
      toast.error("Interest name is required");
      return;
    }

    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const url = isNew
        ? "/api/masters/academic-interest"
        : `/api/masters/academic-interest/${interestId}`;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interest_name: interestName }),
      });

      if (!response.ok) {
        throw new Error("Failed to save interest");
      }

      toast.success(
        isNew
          ? "Interest created successfully"
          : "Interest updated successfully"
      );
      router.push("/masters/academic-interest");
    } catch (error) {
      toast.error("Failed to save interest");
      console.error(error);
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
              href="/masters/academic-interest"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              <FiArrowLeft size={24} />
            </Link>
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiBook /> {isNew ? "Add New Interest" : "Edit Interest"}
            </h2>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
            <div className="space-y-6">
              {/* Interest Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interest Name *
                </label>
                <input
                  type="text"
                  value={interestName}
                  onChange={(e) => setInterestName(e.target.value)}
                  placeholder="e.g., Engineering, Medicine, Business"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Timestamps */}
              {interest && (
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <p className="font-medium">Created</p>
                    <p>
                      {interest.created_datetime
                        ? new Date(interest.created_datetime).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">Updated</p>
                    <p>
                      {interest.updated_datetime
                        ? new Date(interest.updated_datetime).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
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
                  href="/masters/academic-interest"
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
