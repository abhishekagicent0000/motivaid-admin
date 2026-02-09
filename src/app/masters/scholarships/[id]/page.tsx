"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import toast from "react-hot-toast";
import { FiAward, FiArrowLeft, FiSave } from "react-icons/fi";
import Link from "next/link";

interface Scholarship {
  id: number;
  name: string;
  awarded_amount?: number;
  available_from?: string;
  closing_date?: string;
  eligibility_requirements?: string;
  selection_criteria?: string;
  official_link?: string;
  interest_id?: number;
  state_ids?: string;
  easy_apply_ids?: string;
  underrepresented_identities_ids?: string;
  is_active?: number;
  created_datetime?: string;
  updated_datetime?: string;
}

interface MasterOption {
  id: number;
  name: string;
}

interface Interest {
  interest_id: number;
  interest_name: string;
}

export default function ScholarshipDetailPage() {
  const params = useParams();
  const router = useRouter();
  const scholarshipId = params.id as string;
  const isNew = scholarshipId === "new";

  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [name, setName] = useState("");
  const [awardedAmount, setAwardedAmount] = useState("");
  const [availableFrom, setAvailableFrom] = useState("");
  const [closingDate, setClosingDate] = useState("");
  const [eligibility, setEligibility] = useState("");
  const [selection, setSelection] = useState("");
  const [officialLink, setOfficialLink] = useState("");
  const [selectedInterestIds, setSelectedInterestIds] = useState<number[]>([]);
  const [selectedStateIds, setSelectedStateIds] = useState<number[]>([]);
  const [selectedEasyApplyIds, setSelectedEasyApplyIds] = useState<number[]>(
    []
  );
  const [selectedUnderrepIds, setSelectedUnderrepIds] = useState<number[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  // Master data
  const [interests, setInterests] = useState<Interest[]>([]);
  const [states, setStates] = useState<MasterOption[]>([]);
  const [easyApplies, setEasyApplies] = useState<MasterOption[]>([]);
  const [underrepIdentities, setUnderrepIdentities] = useState<MasterOption[]>(
    []
  );
  const [loadingMasters, setLoadingMasters] = useState(true);

  useEffect(() => {
    fetchMasterData();
    if (!isNew) {
      fetchScholarship();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scholarshipId, isNew]);

  const fetchMasterData = async () => {
    try {
      const [interestsRes, statesRes, easyAppliesRes, underrepRes] =
        await Promise.all([
          fetch("/api/masters/academic-interest"),
          fetch("/api/masters/state"),
          fetch("/api/masters/easy-apply"),
          fetch("/api/masters/underrepresented-identity"),
        ]);

      const interestsData = await interestsRes.json();
      const statesData = await statesRes.json();
      const easyData = await easyAppliesRes.json();
      const underrepData = await underrepRes.json();

      setInterests(interestsData);
      setStates(
        statesData.map((s: any) => ({
          id: s.id,
          name: s.name,
        }))
      );
      setEasyApplies(
        easyData.map((e: any) => ({
          id: e.id,
          name: e.name,
        }))
      );
      setUnderrepIdentities(
        underrepData.map((u: any) => ({
          id: u.id,
          name: u.name,
        }))
      );
    } catch (error) {
      console.error("Failed to load master data:", error);
      toast.error("Failed to load dropdown options");
    } finally {
      setLoadingMasters(false);
    }
  };

  const fetchScholarship = async () => {
    try {
      const response = await fetch(
        `/api/masters/scholarships/${scholarshipId}`
      );
      if (!response.ok) throw new Error("Failed to fetch scholarship");
      const data = await response.json();
      setScholarship(data);
      setName(data.name || "");
      setAwardedAmount(
        data.awarded_amount != null ? String(data.awarded_amount) : ""
      );
      setAvailableFrom(data.available_from || "");
      setClosingDate(data.closing_date || "");
      setEligibility(data.eligibility_requirements || "");
      setSelection(data.selection_criteria || "");
      setOfficialLink(data.official_link || "");
      setIsActive(data.is_active === 1 || data.is_active === true);

      // Parse and set selected IDs
      const parseIds = (idsString: any): number[] => {
        if (!idsString) return [];

        let parsed: any = idsString;

        // If it's a string, try to parse it
        if (typeof idsString === "string") {
          // Check if it's a JSON string
          if (idsString.startsWith("[")) {
            try {
              parsed = JSON.parse(idsString);
            } catch (e) {
              // If JSON parse fails, try splitting by comma
              console.warn("Failed to parse JSON:", idsString);
              return idsString
                .split(",")
                .map((id) => Number(id.trim().replace(/["\[\]]/g, "")))
                .filter((id) => !isNaN(id));
            }
          } else {
            // Not JSON, try comma split
            return idsString
              .split(",")
              .map((id) => Number(id.trim()))
              .filter((id) => !isNaN(id));
          }
        }

        // Convert all elements to numbers
        if (Array.isArray(parsed)) {
          return parsed.map((id) => Number(id)).filter((id) => !isNaN(id));
        }

        return [];
      };

      const interestIds = parseIds(data.subject_area_ids);
      const stateIds = parseIds(data.state_ids);
      const easyIds = parseIds(data.easy_apply_ids);
      const underrepIds = parseIds(data.underrepresented_identities_ids);

      console.log("Scholarship loaded - Parsed IDs:", {
        interestIds,
        stateIds,
        easyIds,
        underrepIds,
      });

      setSelectedInterestIds(interestIds);
      setSelectedStateIds(stateIds);
      setSelectedEasyApplyIds(easyIds);
      setSelectedUnderrepIds(underrepIds);
    } catch (error) {
      toast.error("Failed to load scholarship details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleId = (
    id: number,
    selectedIds: number[],
    setSelectedIds: (ids: number[]) => void
  ) => {
    const newIds = selectedIds.includes(id)
      ? selectedIds.filter((sid) => sid !== id)
      : [...selectedIds, id];
    setSelectedIds(newIds);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    setSaving(true);
    try {
      const method = isNew ? "POST" : "PUT";
      const url = isNew
        ? "/api/masters/scholarships"
        : `/api/masters/scholarships/${scholarshipId}`;

      const body = {
        name,
        awarded_amount: awardedAmount ? Number(awardedAmount) : null,
        available_from: availableFrom || null,
        closing_date: closingDate || null,
        eligibility_requirements: eligibility || null,
        selection_criteria: selection || null,
        official_link: officialLink || null,
        subject_area_ids:
          selectedInterestIds.length > 0
            ? JSON.stringify(selectedInterestIds)
            : null,
        state_ids:
          selectedStateIds.length > 0 ? JSON.stringify(selectedStateIds) : null,
        easy_apply_ids:
          selectedEasyApplyIds.length > 0
            ? JSON.stringify(selectedEasyApplyIds)
            : null,
        underrepresented_identities_ids:
          selectedUnderrepIds.length > 0
            ? JSON.stringify(selectedUnderrepIds)
            : null,
        is_active: isActive ? 1 : 0,
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error("Failed to save scholarship");

      toast.success(isNew ? "Scholarship created" : "Scholarship updated");
      router.push("/masters/scholarships");
    } catch (error) {
      toast.error("Failed to save scholarship");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading || loadingMasters) {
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
              href="/masters/scholarships"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              <FiArrowLeft size={24} />
            </Link>
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <FiAward /> {isNew ? "Add New Scholarship" : "Edit Scholarship"}
            </h2>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 max-w-5xl">
            <div className="grid grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Scholarship name"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Awarded Amount
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={awardedAmount}
                      onChange={(e) => setAwardedAmount(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Active
                    </label>
                    <div className="flex items-center h-9">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={(e) => setIsActive(e.target.checked)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">Yes</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Available From
                    </label>
                    <input
                      type="date"
                      value={availableFrom}
                      onChange={(e) => setAvailableFrom(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Closing Date
                    </label>
                    <input
                      type="date"
                      value={closingDate}
                      onChange={(e) => setClosingDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Official Link
                  </label>
                  <input
                    type="text"
                    value={officialLink}
                    onChange={(e) => setOfficialLink(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Eligibility Requirements
                  </label>
                  <textarea
                    value={eligibility}
                    onChange={(e) => setEligibility(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Selection Criteria
                  </label>
                  <textarea
                    value={selection}
                    onChange={(e) => setSelection(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Right Column - Checkboxes */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject Area
                  </label>
                  <div className="border border-gray-300 rounded-lg p-3 h-40 overflow-y-auto space-y-2">
                    {interests.length > 0 ? (
                      interests.map((interest) => (
                        <label
                          key={interest.interest_id}
                          className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                        >
                          <input
                            type="checkbox"
                            checked={selectedInterestIds.includes(
                              interest.interest_id
                            )}
                            onChange={() =>
                              toggleId(
                                interest.interest_id,
                                selectedInterestIds,
                                setSelectedInterestIds
                              )
                            }
                            className="w-4 h-4"
                          />
                          <span className="text-sm">
                            {interest.interest_name}
                          </span>
                        </label>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">
                        No interests available
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    States
                  </label>
                  <div className="border border-gray-300 rounded-lg p-3 h-40 overflow-y-auto space-y-2">
                    {states.length > 0 ? (
                      states.map((state) => (
                        <label
                          key={state.id}
                          className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                        >
                          <input
                            type="checkbox"
                            checked={selectedStateIds.includes(state.id)}
                            onChange={() =>
                              toggleId(
                                state.id,
                                selectedStateIds,
                                setSelectedStateIds
                              )
                            }
                            className="w-4 h-4"
                          />
                          <span className="text-sm">{state.name}</span>
                        </label>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">
                        No states available
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Easy Apply
                  </label>
                  <div className="border border-gray-300 rounded-lg p-3 h-40 overflow-y-auto space-y-2">
                    {easyApplies.length > 0 ? (
                      easyApplies.map((option) => (
                        <label
                          key={option.id}
                          className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                        >
                          <input
                            type="checkbox"
                            checked={selectedEasyApplyIds.includes(option.id)}
                            onChange={() =>
                              toggleId(
                                option.id,
                                selectedEasyApplyIds,
                                setSelectedEasyApplyIds
                              )
                            }
                            className="w-4 h-4"
                          />
                          <span className="text-sm">{option.name}</span>
                        </label>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">
                        No options available
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Underrepresented Identities
                  </label>
                  <div className="border border-gray-300 rounded-lg p-3 h-40 overflow-y-auto space-y-2">
                    {underrepIdentities.length > 0 ? (
                      underrepIdentities.map((option) => (
                        <label
                          key={option.id}
                          className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                        >
                          <input
                            type="checkbox"
                            checked={selectedUnderrepIds.includes(option.id)}
                            onChange={() =>
                              toggleId(
                                option.id,
                                selectedUnderrepIds,
                                setSelectedUnderrepIds
                              )
                            }
                            className="w-4 h-4"
                          />
                          <span className="text-sm">{option.name}</span>
                        </label>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">
                        No options available
                      </p>
                    )}
                  </div>
                </div>

                {scholarship && (
                  <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                    <p>
                      <strong>Created:</strong>{" "}
                      {scholarship.created_datetime
                        ? new Date(
                            scholarship.created_datetime
                          ).toLocaleString()
                        : "-"}
                    </p>
                    <p>
                      <strong>Updated:</strong>{" "}
                      {scholarship.updated_datetime
                        ? new Date(
                            scholarship.updated_datetime
                          ).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t mt-6">
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors"
              >
                <FiSave size={18} />
                {saving ? "Saving..." : "Save"}
              </button>

              <Link
                href="/masters/scholarships"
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
