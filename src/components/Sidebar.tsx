"use client";
import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import Image from "next/image";
import {
  FiBarChart2,
  FiUser,
  FiUsers,
  FiHelpCircle,
  FiSettings,
  FiMessageCircle,
  FiLogOut,
  FiChevronDown,
  FiDatabase,
  FiFileText,
  FiGift,
  FiCheckSquare,
  FiLink,
} from "react-icons/fi";

interface SidebarItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  active?: boolean;
}

const sidebarItems: SidebarItem[] = [
  {
    icon: <FiBarChart2 size={20} />,
    label: "Dashboard",
    href: "/",
  },
  { icon: <FiUser size={20} />, label: "Students", href: "/students" },
  {
    icon: <FiHelpCircle size={20} />,
    label: "Counselors",
    href: "/counselors",
  },
  {
    icon: <FiFileText size={20} />,
    label: "Articles",
    href: "/masters/articles",
  },
  {
    icon: <FiGift size={20} />,
    label: "Scholarships",
    href: "/masters/scholarships",
  },
  {
    icon: <FiCheckSquare size={20} />,
    label: "Task",
    href: "/tasks",
  },
  {
    icon: <FiLink size={20} />,
    label: "User Connections",
    href: "/user-connections",
  },
];

const masterItems = [
  { label: "Academic Interest", href: "/masters/academic-interest" },
  { label: "College Journey Stage", href: "/masters/college-journey-stage" },
  { label: "College", href: "/masters/college" },
  {
    label: "Communication Preference",
    href: "/masters/communication-preference",
  },
  { label: "Counselor Service", href: "/masters/counselor-service" },
  { label: "Easy Apply", href: "/masters/easy-apply" },
  { label: "Field of Study", href: "/masters/field-of-study" },
  { label: "Flag", href: "/masters/flag" },
  { label: "Funding Plan", href: "/masters/funding-plan" },
  { label: "School", href: "/masters/school" },
  { label: "States", href: "/masters/state" },
  {
    label: "Underrepresented Identities",
    href: "/masters/underrepresented-identity",
  },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [expandedMasters, setExpandedMasters] = useState(false);

  // Check if any master item is active to auto-expand Masters section
  const isMastersActive = masterItems.some((item) =>
    pathname.startsWith(item.href)
  );

  React.useEffect(() => {
    if (isMastersActive) {
      setExpandedMasters(true);
    }
  }, [pathname, isMastersActive]);

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
      toast.success("Logged out");
    } catch (e) {
      toast.error("Logout failed");
      // ignore errors and redirect anyway
    }
    router.push("/login");
  };
  return (
    <aside
      className="w-64 min-h-screen p-6 flex flex-col relative"
      style={{
        background:
          "linear-gradient(0deg, #6397EE 0%, #5EADF2 50%, #50C4F2 100%)",
      }}
    >
      {/* Logo Section */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-lg bg-white bg-opacity-15 flex items-center justify-center hover:bg-opacity-25 transition-all">
            <Image
              src="/0.svg"
              alt="MotiVaid Logo"
              width={24}
              height={24}
              className="text-white"
            />
          </div>
          <h1 className="text-2xl font-bold text-white">MotiVaid</h1>
        </div>
        <p className="text-blue-100 text-xs mt-1 ml-1">Admin Panel</p>
      </div>

      {/* Divider */}
      <div className="h-px bg-white bg-opacity-20 mb-6"></div>

      {/* Navigation Menu */}
      <nav className="flex-1 space-y-1">
        <p className="text-blue-100 text-xs font-semibold uppercase tracking-wider mb-4 ml-4">
          Main
        </p>
        {sidebarItems.map((item) => {
          let isActive = false;
          if (item.href === "/") {
            isActive = pathname === "/";
          } else {
            isActive = pathname.startsWith(item.href);
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-blue-700 bg-opacity-40 text-white font-semibold shadow-md"
                  : "text-blue-50 hover:shadow-md hover:bg-blue-700 hover:bg-opacity-30"
              }`}
            >
              <span className="flex-shrink-0 transition-transform duration-200">
                {item.icon}
              </span>
              <span className="text-sm">{item.label}</span>
            </Link>
          );
        })}

        {/* Masters Section */}
        <div className="mt-6">
          <p className="text-blue-100 text-xs font-semibold uppercase tracking-wider mb-4 ml-4">
            Configuration
          </p>
          <button
            onClick={() => setExpandedMasters(!expandedMasters)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-blue-50 hover:shadow-md hover:bg-blue-700 hover:bg-opacity-30 ${
              expandedMasters || isMastersActive
                ? "bg-blue-700 bg-opacity-40 text-white font-semibold shadow-md"
                : ""
            }`}
          >
            <span className="flex-shrink-0">
              <FiDatabase size={20} />
            </span>
            <span className="text-sm flex-1 text-left">Masters</span>
            <FiChevronDown
              size={18}
              className={`transition-transform duration-300 ${
                expandedMasters ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Masters Submenu */}
          {expandedMasters && (
            <div className="ml-4 mt-2 space-y-1 border-l border-blue-400 border-opacity-30 pl-4">
              {masterItems.map((item) => {
                // Use exact match for master items to avoid partial path conflicts
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-all duration-200 ${
                      isActive
                        ? "bg-blue-600 bg-opacity-40 text-white font-semibold shadow-md"
                        : "text-blue-100 hover:shadow-md hover:bg-blue-700 hover:bg-opacity-20"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Additional Menu Items */}
        <div className="mt-6">
          <div className="space-y-1">
            {[
              {
                icon: <FiMessageCircle size={20} />,
                label: "Messages",
                href: "/messages",
              },
              // {
              //   icon: <FiSettings size={20} />,
              //   label: "Settings",
              //   href: "/settings",
              // },
            ].map((item) => {
              let isActive = false;
              if (item.href === "/") {
                isActive = pathname === "/";
              } else {
                isActive = pathname.startsWith(item.href);
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-blue-700 bg-opacity-40 text-white font-semibold shadow-md"
                      : "text-blue-50 hover:shadow-md hover:bg-blue-700 hover:bg-opacity-30"
                  }`}
                >
                  <span className="flex-shrink-0 transition-transform duration-200">
                    {item.icon}
                  </span>
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Divider */}
      <div className="h-px bg-white bg-opacity-20 mb-4"></div>

      {/* Footer Section */}
      <div className="space-y-4">
        {/* User Profile */}
        <div className="bg-blue-700 bg-opacity-20 backdrop-blur-sm rounded-lg p-4 border border-blue-400 border-opacity-20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-blue-400 bg-opacity-30 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">
                Admin User
              </p>
              <p className="text-blue-100 text-xs truncate">
                admin@motivaid.com
              </p>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-blue-50 hover:shadow-md hover:bg-blue-700 hover:bg-opacity-30 transition-all duration-200 text-sm font-medium"
        >
          <FiLogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
