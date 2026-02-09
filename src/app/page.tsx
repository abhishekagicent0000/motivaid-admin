import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import StatsCard from "@/components/StatsCard";
import DataTable from "@/components/DataTable";
import { getRecentUsers } from "@/lib/db";
import {
  FiUser,
  FiUsers,
  FiHelpCircle,
  FiMessageCircle,
  FiCheckCircle,
  FiPauseCircle,
} from "react-icons/fi";
import { getTotalUsers, getRoleCount } from "@/lib/db";

export default async function Home() {
  // fetch counts from DB
  const [totalUsers, studentCount, counselorCount] = await Promise.all([
    getTotalUsers(),
    getRoleCount("STUDENT"),
    getRoleCount("COUNSELOR"),
  ]);

  const dashboardStats = [
    {
      title: "Total Users",
      value: String(totalUsers),
      icon: <FiUsers size={24} />,
      trend: undefined,
      trendPositive: true,
      color: "blue",
    },
    {
      title: "Total Students",
      value: String(studentCount),
      icon: <FiUser size={24} />,
      trend: undefined,
      trendPositive: true,
      color: "green",
    },
    {
      title: "Total Counselors",
      value: String(counselorCount),
      icon: <FiHelpCircle size={24} />,
      trend: undefined,
      trendPositive: true,
      color: "purple",
    },
    {
      title: "Messages",
      value: "86",
      icon: <FiMessageCircle size={24} />,
      trend: "-4.0%",
      trendPositive: false,
      color: "orange",
    },
  ];

  const rawRecent = await getRecentUsers(5);
  const recentUsers = rawRecent.map((u) => ({
    id: `U-${u.user_id}`,
    name: u.email_id.split("@")[0] || u.email_id,
    email: u.email_id,
    status: u.is_blocked ? (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
        <FiPauseCircle size={14} /> Blocked
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
        <FiCheckCircle size={14} /> Active
      </span>
    ),
    joinDate: new Date(u.created_datetime).toISOString().slice(0, 10),
  }));

  return (
    <div className="flex bg-gray-50 min-h-screen">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <TopBar />

        {/* Content */}
        <div className="flex-1 p-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {dashboardStats.map((stat, idx) => (
              <StatsCard
                key={idx}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                trend={stat.trend}
                trendPositive={stat.trendPositive}
                color={stat.color}
              />
            ))}
          </div>

          {/* Data Table */}
          <DataTable
            title="Recent Users"
            icon={<FiUsers size={20} />}
            columns={[
              { key: "id", header: "User ID" },
              { key: "name", header: "Name" },
              { key: "email", header: "Email" },
              { key: "status", header: "Status" },
              { key: "joinDate", header: "Join Date" },
            ]}
            rows={recentUsers}
          />
        </div>
      </div>
    </div>
  );
}
