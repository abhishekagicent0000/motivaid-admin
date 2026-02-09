"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import toast from "react-hot-toast";
import { FiMapPin, FiArrowLeft, FiSave } from "react-icons/fi";
import Link from "next/link";

interface CollegeJourneyStage {
  stage_id: number;
  stage_name: string;
  description?: string;
  created_datetime?: string;
  updated_datetime?: string;
}

export default function CollegeJourneyStageDetailPage() {
  const params = useParams();
  const router = useRouter();
  const stageId = params.id as string;
  const isNew = stageId === "new";

  const [stage, setStage] = useState<CollegeJourneyStage | null>(null);
  const [stageName, setStageName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew) {
      fetchStage();
    }
  }, [stageId, isNew]);

  const fetchStage = async () => {
    try {
      const response = await fetch(
        `/api/masters/college-journey-stage/${stageId}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch stage");
      }
      const data = await response.json();
      setStage(data);
      setStageName(data.stage_name);
      setDescription(data.description || "");
    } catch (error) {
      toast.error("Failed to load stage details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!stageName.trim()) {
      toast.error("Stage name is required");
      return;
    }

    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const url = isNew
        ? "/api/masters/college-journey-stage"
        : `/api/masters/college-journey-stage/${stageId}`;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage_name: stageName,
          description: description || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save stage");
      }

      toast.success(
        isNew ? "Stage created successfully" : "Stage updated successfully"
      );
      router.push("/masters/college-journey-stage");
    } catch (error) {
      toast.error("Failed to save stage");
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
              href="/masters/college-journey-stage"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              <FiArrowLeft size={24} />
            </Link>
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiMapPin /> {isNew ? "Add New Stage" : "Edit Stage"}
            </h2>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
            <div className="space-y-6">
              {/* Stage Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stage Name *
                </label>
                <input
                  type="text"
                  value={stageName}
                  onChange={(e) => setStageName(e.target.value)}
                  placeholder="e.g., High School Junior, College Senior"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Description Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter stage description..."
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Timestamps */}
              {stage && (
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <p className="font-medium">Created</p>
                    <p>
                      {stage.created_datetime
                        ? new Date(stage.created_datetime).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">Updated</p>
                    <p>
                      {stage.updated_datetime
                        ? new Date(stage.updated_datetime).toLocaleString()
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
                  href="/masters/college-journey-stage"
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
