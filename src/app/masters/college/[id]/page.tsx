"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { AdditionalInfoForm } from "@/components/AdditionalInfoForm";
import toast from "react-hot-toast";
import { FiHome, FiArrowLeft, FiSave } from "react-icons/fi";
import Link from "next/link";

interface College {
  id: number;
  logo?: string;
  name: string;
  location: string;
  info_json?: Record<string, unknown>;
  created_datetime?: string;
  updated_datetime?: string;
}

// Default template for new colleges
const defaultTemplate = {
  Stats: {
    Acceptance_Rate: "",
    Average_ACT_Score: "",
    Average_SAT_Score: "",
  },
  School_Type: "",
  Honors_College: "",
  Application_Method: {
    Common_App: "",
    Application_Fee: "",
  },
  Application_Deadlines: {
    Early_Action: "",
    Priority_Deadline: "",
    Regular_Decision: "",
  },
  Religious_Affiliation: "",
  Application_Requirement: {
    Requirement_Details: "",
    "SAT/ACT_Requirement": "",
    Date: "",
  },
  Estimated_Cost_of_Education: {
    Out_of_State: "",
    In_State_Fees: "",
    In_State_Tuition: "",
    Average_Net_Price: "",
  },
};

// Placeholder hints for fields
const placeholders: Record<string, string> = {
  Acceptance_Rate: "e.g., 64%",
  Average_ACT_Score: "e.g., 25",
  Average_SAT_Score: "e.g., 1175",
  School_Type: "e.g., Private - Not for profit",
  Honors_College: "e.g., No Honors College",
  Common_App: "e.g., Accepted",
  Application_Fee: "e.g., $50",
  Early_Action: "e.g., November 01",
  Priority_Deadline: "e.g., December 01",
  Regular_Decision: "e.g., February 01",
  Religious_Affiliation: "e.g., Christian - other",
  Requirement_Details: "e.g., Test Scores will not be used...",
  "SAT/ACT_Requirement": "e.g., Optional",
  Out_of_State: "e.g., $42,100",
  In_State_Fees: "e.g., $280",
  In_State_Tuition: "e.g., $42,100",
  Average_Net_Price: "e.g., $28,311",
};

export default function CollegeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const collegeId = params.id as string;
  const isNew = collegeId === "new";

  const [college, setCollege] = useState<College | null>(null);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [logo, setLogo] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [infoJson, setInfoJson] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  const fetchCollege = useCallback(async () => {
    try {
      const response = await fetch(`/api/masters/college/${collegeId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch college");
      }
      const data = await response.json();
      setCollege(data);
      setName(data.name ?? "");
      setLocation(data.location ?? "");
      setLogo(data.logo ?? "");
      setPreviewUrl(data.logo ?? null);
      setInfoJson(
        data.info_json ? JSON.stringify(data.info_json, null, 2) : ""
      );
    } catch (error) {
      toast.error("Failed to load college details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [collegeId]);

  useEffect(() => {
    if (!isNew) {
      fetchCollege();
    } else {
      // Initialize with template for new colleges
      setInfoJson(JSON.stringify(defaultTemplate, null, 2));
      setLoading(false);
    }
  }, [collegeId, isNew, fetchCollege]);

  const handleSave = async () => {
    if (!(name ?? "").trim()) {
      toast.error("College name is required");
      return;
    }
    if (!(location ?? "").trim()) {
      toast.error("Location is required");
      return;
    }

    setSaving(true);
    try {
      let parsedInfo = null;
      if ((infoJson ?? "").trim()) {
        try {
          parsedInfo = JSON.parse(infoJson);
        } catch {
          toast.error("Invalid JSON in info field");
          setSaving(false);
          return;
        }
      }

      const method = isNew ? "POST" : "PUT";
      const url = isNew
        ? "/api/masters/college"
        : `/api/masters/college/${collegeId}`;

      let response: Response;
      if (logoFile) {
        const formData = new FormData();
        formData.append("name", name);
        formData.append("location", location);
        formData.append("info_json", JSON.stringify(parsedInfo || {}));
        formData.append("logoFile", logoFile);

        response = await fetch(url, {
          method,
          body: formData,
        });
      } else {
        response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            location,
            logo: logo || null,
            info_json: parsedInfo,
          }),
        });
      }

      if (!response.ok) {
        throw new Error("Failed to save college");
      }

      toast.success(
        isNew ? "College created successfully" : "College updated successfully"
      );
      router.push("/masters/college");
    } catch (error) {
      toast.error("Failed to save college");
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
              href="/masters/college"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              <FiArrowLeft size={24} />
            </Link>
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiHome /> {isNew ? "Add New College" : "Edit College"}
            </h2>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Basic Info */}
              <div className="space-y-6">
                {/* College Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Stanford University, MIT"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Location Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location *
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Stanford, CA"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Logo URL Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Logo
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      id="logoFileInput"
                      ref={(el) => {
                        if (el) fileInputRef.current = el;
                      }}
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        setLogoFile(f);
                        if (f) {
                          const obj = URL.createObjectURL(f);
                          setPreviewUrl(obj);
                          setLogo("");
                        }
                      }}
                    />

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 text-sm font-medium"
                      >
                        Upload Image
                      </button>

                      {previewUrl ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (previewUrl && logoFile) URL.revokeObjectURL(previewUrl);
                            setLogoFile(null);
                            setPreviewUrl(null);
                            setLogo("");
                            // clear underlying file input
                            if (fileInputRef.current) fileInputRef.current.value = "";
                          }}
                          className="inline-flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-md text-sm"
                        >
                          Remove
                        </button>
                      ) : (
                        logo ? (
                          <a
                            href={logo}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            View current
                          </a>
                        ) : null
                      )}
                    </div>

                    {previewUrl && (
                      <div className="mt-3 sm:mt-0">
                        <p className="text-sm text-gray-600 mb-2">Preview</p>
                        <div className="w-28 h-28 rounded overflow-hidden border">
                          <img
                            src={previewUrl}
                            alt="College Logo Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Timestamps */}
                {college && (
                  <div className="border-t pt-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">
                      Timestamps
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>
                        <p className="font-medium">Created</p>
                        <p>
                          {college.created_datetime
                            ? new Date(
                                college.created_datetime
                              ).toLocaleString()
                            : "-"}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium">Updated</p>
                        <p>
                          {college.updated_datetime
                            ? new Date(
                                college.updated_datetime
                              ).toLocaleString()
                            : "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Additional Info */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Info
                </label>
                <AdditionalInfoForm
                  infoJson={infoJson}
                  setInfoJson={setInfoJson}
                  placeholders={placeholders}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-8 pt-6 border-t">
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors"
              >
                <FiSave size={18} />
                {saving ? "Saving..." : "Save"}
              </button>

              <Link
                href="/masters/college"
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white font-semibold rounded-lg transition-colors"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
