import React from "react";
import { getCounselorProfile } from "@/lib/db";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import Image from "next/image";
import Link from "next/link";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiGlobe,
  FiCalendar,
  FiBook,
  FiDollarSign,
  FiCheckCircle,
  FiXCircle,
  FiArrowLeft,
  FiAward,
} from "react-icons/fi";

export default async function CounselorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = parseInt(id, 10);

  if (isNaN(userId)) return <NotFound />;

  const profile: any = await getCounselorProfile(userId);
  if (!profile) return <NotFound message="Counselor not found." />;

  const fullName =
    `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || "N/A";

  let avatarUrl = "";
  if (profile.image_url) {
    // If it's already a full URL, use it; otherwise construct S3 URL from key
    if (profile.image_url.startsWith("http")) {
      avatarUrl = profile.image_url;
    } else {
      avatarUrl = `https://dev-motivaid.s3.us-east-2.amazonaws.com/${profile.image_url}`;
    }
  } else {
    avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      fullName
    )}&background=6366f1&color=fff&bold=true`;
  }

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />

        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Link
              href="/counselors"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Counselors
            </Link>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-6">
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                  <Image
                    src={avatarUrl}
                    alt={fullName}
                    width={96}
                    height={96}
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                        {fullName}
                      </h1>
                      <p className="text-gray-600 flex items-center gap-2 mb-2">
                        <FiMail className="w-4 h-4" /> {profile.email_id}
                      </p>
                      {profile.phone_number && (
                        <p className="text-gray-600 flex items-center gap-2">
                          <FiPhone className="w-4 h-4" /> {profile.phone_number}
                        </p>
                      )}
                    </div>

                    <div>
                      {profile.is_blocked ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm font-medium">
                          <FiXCircle className="w-4 h-4" /> Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-medium">
                          <FiCheckCircle className="w-4 h-4" /> Active
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card title="Personal Information">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    <Field
                      label="Role Title"
                      value={profile.role_title}
                      icon={<FiAward className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="School"
                      value={profile.school_name || profile.school_id}
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Services"
                      value={profile.service_names || profile.services_id}
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Communication Preference"
                      value={
                        profile.communication_preference_name ||
                        profile.communication_prefer_id
                      }
                      icon={<FiMail className="w-4 h-4 text-gray-400" />}
                    />

                    <Field
                      label="Address"
                      value={formatAddress(profile)}
                      className="col-span-2"
                      icon={<FiMapPin className="w-4 h-4 text-gray-400" />}
                    />

                    <Field
                      label="Bio"
                      value={(profile as any).bio || "No bio provided"}
                      className="col-span-2"
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                </Card>

                <Card title="Profile Details">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    <Field
                      label="City"
                      value={profile.city}
                      icon={<FiMapPin className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="State"
                      value={profile.state}
                      icon={<FiMapPin className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Country"
                      value={profile.country_code}
                      icon={<FiGlobe className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Latitude"
                      value={profile.latitude}
                      icon={<FiMapPin className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Longitude"
                      value={profile.longitude}
                      icon={<FiMapPin className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Academic Interests"
                      value={
                        profile.interest_names || profile.academic_interests
                      }
                      icon={<FiAward className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Field of Study"
                      value={profile.field_of_study}
                      icon={<FiBook className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                </Card>
              </div>

              <div className="space-y-6">
                <Card title="Account Information">
                  <div className="space-y-5">
                    <Field
                      label="Member Since"
                      value={formatDate(profile.created_datetime)}
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Last Updated"
                      value={formatDate(profile.updated_datetime)}
                      icon={<FiCalendar className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="User ID"
                      value={`U-${profile.user_id}`}
                      icon={<FiUser className="w-4 h-4 text-gray-400" />}
                    />
                    <Field
                      label="Role"
                      value={profile.role}
                      icon={<FiUser className="w-4 h-4 text-gray-400" />}
                    />
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// Components
function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-base font-semibold text-gray-900 mb-5">{title}</h2>
      {children}
    </div>
  );
}

function Field({
  label,
  value,
  className = "",
  icon,
}: {
  label: string;
  value?: string | number | null;
  className?: string;
  icon?: React.ReactElement;
}) {
  const displayValue = value ?? "—";
  return (
    <div className={className}>
      <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-2">
        {icon && <span className="text-gray-400">{icon}</span>}
        <span>{label}</span>
      </p>
      <p className="text-sm text-gray-900">{displayValue}</p>
    </div>
  );
}

function NotFound({
  message = "Invalid counselor ID or counselor not found.",
}: {
  message?: string;
}) {
  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiUser className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Counselor Not Found
            </h2>
            <p className="text-gray-600 mb-6">{message}</p>
            <Link
              href="/counselors"
              className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Counselors
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helpers
function formatDate(dateStr?: string | null) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "Invalid date";
  }
}

function formatAddress(profile: Record<string, unknown>) {
  const parts = [
    profile.address,
    profile.city,
    profile.state,
    profile.country_code,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
}
