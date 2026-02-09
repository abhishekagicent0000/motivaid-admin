import React from "react";
import { FiArrowUp, FiArrowDown } from "react-icons/fi";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendPositive?: boolean;
  color?: string;
}

export default function StatsCard({
  title,
  value,
  icon,
  trend,
  trendPositive = true,
  color = "blue",
}: StatsCardProps) {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    purple: "bg-purple-100 text-purple-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {trend && (
            <div
              className={`flex items-center gap-1 text-sm mt-2 ${
                trendPositive ? "text-green-600" : "text-red-600"
              }`}
            >
              {trendPositive ? (
                <FiArrowUp size={16} />
              ) : (
                <FiArrowDown size={16} />
              )}
              <span>{trend}</span>
            </div>
          )}
        </div>
        <div
          className={`${
            colorClasses[color as keyof typeof colorClasses]
          } p-4 rounded-lg`}
        >
          <div className="text-2xl">{icon}</div>
        </div>
      </div>
    </div>
  );
}
