import React from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { getUserConnectionById, getUserNameById } from "@/lib/user-connections";
import {
  FiLink,
  FiArrowLeft,
  FiCheck,
  FiClock,
  FiCalendar,
  FiUserCheck,
} from "react-icons/fi";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function UserConnectionDetailPage({ params }: PageProps) {
  const { id } = await params;
  const [sentToStr, sentByStr] = id.split("-");
  const sentTo = Number(sentToStr);
  const sentBy = Number(sentByStr);

  if (isNaN(sentTo) || isNaN(sentBy)) {
    return (
      <div className="flex bg-gray-50 min-h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <main className="flex-1 p-6 lg:p-10">
            <div className="max-w-4xl mx-auto">
              <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
                <p className="font-semibold">Invalid Connection ID</p>
                <p className="text-sm mt-1">
                  The connection identifier format is not valid.
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const connection = await getUserConnectionById(sentTo, sentBy);

  if (!connection) {
    return (
      <div className="flex bg-gray-50 min-h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <main className="flex-1 p-6 lg:p-10">
            <div className="max-w-4xl mx-auto">
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-6 py-4 rounded-lg">
                <p className="font-semibold">Connection Not Found</p>
                <p className="text-sm mt-1">
                  No connection exists with the provided ID.
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const sentToName = await getUserNameById(sentTo);
  const sentByName = await getUserNameById(sentBy);

  const formatDate = (dateStr: string | null) =>
    dateStr
      ? new Date(dateStr).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "—";

  const isAccepted = connection.is_accepted === 1;

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />

        <main className="flex-1 p-6 lg:p-10">
          <div className="max-w-5xl mx-auto">
            {/* Breadcrumb */}
            <Link
              href="/user-connections"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6 text-sm transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to All Connections
            </Link>

            {/* Page Header */}
            <div className="flex items-start justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-xl bg-blue-100 text-blue-600">
                  <FiLink className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Connection Details
                  </h1>
                  <p className="text-gray-600 mt-1">
                    ID: {sentTo}-{sentBy}
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div
                className={`flex items-center gap-3 px-5 py-3 rounded-full font-medium text-sm ${
                  isAccepted
                    ? "bg-green-100 text-green-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {isAccepted ? (
                  <FiCheck className="w-5 h-5" />
                ) : (
                  <FiClock className="w-5 h-5" />
                )}
                <span>{isAccepted ? "Accepted" : "Pending Acceptance"}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Info Card */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                  <div className="px-8 py-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <FiUserCheck className="w-5 h-5 text-blue-600" />
                      Connection Parties
                    </h2>
                  </div>

                  <div className="p-8 space-y-8">
                    <div className="flex items-center justify-between py-6 border-b border-gray-100 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Request Sent To
                        </p>
                        <p className="text-lg font-semibold text-gray-900 mt-1">
                          {sentToName || "Unknown User"}
                        </p>
                        <p className="text-sm text-gray-500">
                          User ID: {sentTo}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                          Recipient
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-6 border-b border-gray-100 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Request Sent By
                        </p>
                        <p className="text-lg font-semibold text-gray-900 mt-1">
                          {sentByName || "Unknown User"}
                        </p>
                        <p className="text-sm text-gray-500">
                          User ID: {sentBy}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium">
                          Sender
                        </span>
                      </div>
                    </div>

                    <div className="pt-4">
                      <p className="text-sm font-medium text-gray-500">
                        Status
                      </p>
                      <p
                        className={`text-xl font-bold mt-2 ${
                          isAccepted ? "text-green-600" : "text-amber-600"
                        }`}
                      >
                        {isAccepted
                          ? "Accepted & Active"
                          : "Awaiting Acceptance"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline / Dates Sidebar */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <FiCalendar className="w-5 h-5 text-gray-600" />
                    Timeline
                  </h3>

                  <div className="space-y-6">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Created
                      </p>
                      <p className="text-base font-semibold text-gray-900 mt-1">
                        {formatDate(connection.created_datetime)}
                      </p>
                    </div>

                    {connection.updated_datetime && (
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Last Updated
                        </p>
                        <p className="text-base font-semibold text-gray-900 mt-1">
                          {formatDate(connection.updated_datetime)}
                        </p>
                      </div>
                    )}

                    {isAccepted && connection.updated_datetime && (
                      <div className="pt-4 mt-4 border-t border-gray-200">
                        <p className="text-sm font-medium text-green-700 flex items-center gap-2">
                          <FiCheck className="w-4 h-4" />
                          Connection Accepted
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Summary Card */}
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 shadow-lg">
                  <h3 className="text-lg font-bold mb-3">Summary</h3>
                  <div className="space-y-3 text-blue-50">
                    <p className="text-sm">
                      <span className="font-medium">{sentByName}</span>{" "}
                      requested to connect with{" "}
                      <span className="font-medium">{sentToName}</span>
                    </p>
                    <p className="text-sm opacity-90">
                      Status:{" "}
                      <span className="font-semibold">
                        {isAccepted ? "Connected" : "Pending"}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
