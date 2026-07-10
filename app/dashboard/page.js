"use client";

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

const STATUS_LABELS = {
  not_applied: "⬜ Not Applied",
  applied: "✅ Applied",
  bookmarked: "⭐ Bookmarked",
  skipped: "❌ Skipped",
  interviewing: "📞 Interviewing",
  offered: "🎉 Offered",
  rejected: "😞 Rejected",
};

const STATUS_COLORS = {
  not_applied: "bg-gray-100 text-gray-700",
  applied: "bg-blue-100 text-blue-700",
  bookmarked: "bg-yellow-100 text-yellow-700",
  skipped: "bg-red-100 text-red-700",
  interviewing: "bg-purple-100 text-purple-700",
  offered: "bg-green-100 text-green-700",
  rejected: "bg-red-200 text-red-800",
};

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    setLoading(true);
    const res = await fetch("/api/analytics");
    const data = await res.json();
    setAnalytics(data);
    setLoading(false);
  }

  if (loading)
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="p-8 text-center text-gray-500">
          Loading analytics...
        </div>
      </div>
    );

  const {
    summary,
    by_status,
    by_city,
    by_company,
    expiring_soon,
    by_job_type,
  } = analytics;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="px-6 py-6 max-w-7xl mx-auto">
        {/* Page Title */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">📊 Dashboard</h2>
          <p className="text-gray-500 text-sm">
            Overview of your job search progress
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            {
              label: "Total Jobs",
              value: summary.total,
              color: "bg-blue-50 border-blue-200",
              text: "text-blue-700",
            },
            {
              label: "🟢 Strong Match",
              value: summary.strong,
              color: "bg-green-50 border-green-200",
              text: "text-green-700",
            },
            {
              label: "🟡 Partial Match",
              value: summary.partial,
              color: "bg-yellow-50 border-yellow-200",
              text: "text-yellow-700",
            },
            {
              label: "✅ Applied",
              value: by_status["applied"] || 0,
              color: "bg-blue-50 border-blue-200",
              text: "text-blue-700",
            },
            {
              label: "⭐ Bookmarked",
              value: by_status["bookmarked"] || 0,
              color: "bg-yellow-50 border-yellow-200",
              text: "text-yellow-700",
            },
            {
              label: "❌ Skipped",
              value: by_status["skipped"] || 0,
              color: "bg-red-50 border-purple-200",
              text: "text-red-550px",
            },
            {
              label: "📞 Interviewing",
              value: by_status["interviewing"] || 0,
              color: "bg-purple-50 border-purple-200",
              text: "text-purple-700",
            },
            {
              label: "😞 Rejected",
              value: by_status["rejected"] || 0,
              color: "bg-red-50 border-red-200",
              text: "text-red-700",
            },
          ].map((card, i) => (
            <div
              key={i}
              className={`${card.color} border rounded-lg p-4 text-center`}
            >
              <div className={`text-3xl font-bold ${card.text}`}>
                {card.value}
              </div>
              <div className="text-sm text-gray-600 mt-1">{card.label}</div>
            </div>
          ))}
        </div>

        {/* Two Column Section */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Jobs by Status */}
          <div className="bg-white rounded-lg border p-4">
            <h3 className="font-semibold text-gray-700 mb-3">
              📋 Jobs by Status
            </h3>
            <div className="space-y-2">
              {Object.entries(by_status)
                .sort((a, b) => b[1] - a[1])
                .map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between"
                  >
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[status]}`}
                    >
                      {STATUS_LABELS[status] || status}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-100 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${(count / summary.total) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-700 w-8 text-right">
                        {count}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Jobs by Type */}
          <div className="bg-white rounded-lg border p-4">
            <h3 className="font-semibold text-gray-700 mb-3">
              💼 Jobs by Type
            </h3>
            <div className="space-y-2">
              {by_job_type.map(({ type, count }) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{type}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${(count / summary.total) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Two Column Section */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Top Cities */}
          <div className="bg-white rounded-lg border p-4">
            <h3 className="font-semibold text-gray-700 mb-3">📍 Top Cities</h3>
            <div className="space-y-2">
              {by_city.map(({ city, count }) => (
                <div key={city} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{city}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{
                          width: `${(count / by_city[0].count) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Companies */}
          <div className="bg-white rounded-lg border p-4">
            <h3 className="font-semibold text-gray-700 mb-3">
              🏢 Top Companies
            </h3>
            <div className="space-y-2">
              {by_company.map(({ company, count }) => (
                <div
                  key={company}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-gray-600 truncate max-w-[180px]">
                    {company}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-orange-500 h-2 rounded-full"
                        style={{
                          width: `${(count / by_company[0].count) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expiring Soon */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-semibold text-gray-700 mb-3">
            ⚠️ Expiring Soon
            <span className="text-sm font-normal text-gray-500 ml-2">
              (Jobs with deadline in next 7 days)
            </span>
          </h3>
          {expiring_soon.length === 0 ? (
            <p className="text-sm text-gray-500">
              No jobs expiring in the next 7 days! 🎉
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2 font-medium">Job Title</th>
                  <th className="pb-2 font-medium">Company</th>
                  <th className="pb-2 font-medium">City</th>
                  <th className="pb-2 font-medium">Deadline</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {expiring_soon.map((job) => (
                  <tr key={job.id} className="border-t">
                    <td className="py-2 text-gray-800">{job.job_title}</td>
                    <td className="py-2 text-gray-600">{job.company_name}</td>
                    <td className="py-2 text-gray-600">{job.city}</td>
                    <td className="py-2 text-red-600 font-medium">
                      {job.deadline}
                    </td>
                    <td className="py-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[job.status]}`}
                      >
                        {STATUS_LABELS[job.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
