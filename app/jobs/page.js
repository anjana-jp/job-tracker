"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

const STATUS_COLORS = {
  not_applied: "bg-gray-100 text-gray-700",
  applied: "bg-blue-100 text-blue-700",
  bookmarked: "bg-yellow-100 text-yellow-700",
  skipped: "bg-red-100 text-red-700",
  interviewing: "bg-purple-100 text-purple-700",
  offered: "bg-green-100 text-green-700",
  rejected: "bg-red-200 text-red-800",
};

const STATUS_LABELS = {
  not_applied: "⬜ Not Applied",
  applied: "✅ Applied",
  bookmarked: "⭐ Bookmarked",
  skipped: "❌ Skipped",
  interviewing: "📞 Interviewing",
  offered: "🎉 Offered",
  rejected: "😞 Rejected",
};

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState("");
  const [appliedDate, setAppliedDate] = useState("");
  const [allCities, setAllCities] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newJob, setNewJob] = useState({
    job_title: "",
    company_name: "",
    job_url: "",
    city: "",
    posted_date: "",
    deadline: "",
    job_type: "",
    salary: "",
    matched_skills: "",
    languages_required: "",
    notes: "",
    match_level: "strong",
    driving_license_required: false,
  });

  // Filters
  const [search, setSearch] = useState("");
  const [matchFilter, setMatchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");

  // Pagination
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    total_pages: 1,
    limit: 20,
  });

  useEffect(() => {
    fetchJobs();
  }, [page, search, matchFilter, statusFilter, cityFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchCities();
  }, []);

  async function fetchJobs() {
    setLoading(true);
    const params = new URLSearchParams({
      page,
      limit: 20,
      sort_by: sortBy,
      sort_order: sortOrder,
      ...(search && { search }),
      ...(matchFilter && { match_level: matchFilter }),
      ...(statusFilter && { status: statusFilter }),
      ...(cityFilter && { city: cityFilter }),
    });
    const res = await fetch(`/api/jobs?${params}`);
    const data = await res.json();
    setJobs(data.jobs || []);
    setPagination(data.pagination || {});
    setLoading(false);
  }

  async function fetchCities() {
    const res = await fetch("/api/jobs?limit=500");
    const data = await res.json();
    const cities = [
      ...new Set((data.jobs || []).map((j) => j.city).filter(Boolean)),
    ].sort();
    setAllCities(cities);
  }

  async function updateJobStatus(id, status) {
    await fetch("/api/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status,
        notes,
        applied_date: appliedDate || null,
      }),
    });
    fetchJobs();
    setSelectedJob((prev) => (prev ? { ...prev, status } : null));
  }

  async function addManualJob() {
    if (!newJob.job_title || !newJob.company_name) {
      alert("Job title and company name are required!");
      return;
    }
    setAdding(true);
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newJob),
    });
    const data = await res.json();
    if (data.success) {
      setShowAddModal(false);
      setNewJob({
        job_title: "",
        company_name: "",
        job_url: "",
        city: "",
        posted_date: "",
        deadline: "",
        job_type: "",
        salary: "",
        matched_skills: "",
        languages_required: "",
        notes: "",
        match_level: "strong",
        driving_license_required: false,
      });
      fetchJobs();
    }
    setAdding(false);
  }

  function handleFilterChange(setter) {
    return (e) => {
      setter(e.target.value);
      setPage(1);
    };
  }

  function clearFilters() {
    setSearch("");
    setMatchFilter("");
    setStatusFilter("");
    setCityFilter("");
    setSortBy("created_at");
    setSortOrder("desc");
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="px-6 py-6 max-w-7xl mx-auto">
        {/* Page Title */}
        <div className="mb-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">💼 Jobs</h2>
            <p className="text-gray-500 text-sm">
              All jobs matching your profile
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
          >
            ➕ Add Job Manually
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border p-3 mb-4 flex gap-3 flex-wrap items-center">
          <input
            type="text"
            placeholder="🔍 Search title or company..."
            className="border rounded-lg px-3 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={search}
            onChange={handleFilterChange(setSearch)}
          />
          <select
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={matchFilter}
            onChange={handleFilterChange(setMatchFilter)}
          >
            <option value="">All Matches</option>
            <option value="strong">🟢 Strong</option>
            <option value="partial">🟡 Partial</option>
          </select>
          <select
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={statusFilter}
            onChange={handleFilterChange(setStatusFilter)}
          >
            <option value="">All Status</option>
            {Object.entries(STATUS_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
          <select
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={cityFilter}
            onChange={handleFilterChange(setCityFilter)}
          >
            <option value="">All Cities</option>
            {allCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          <select
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
          >
            <option value="created_at">Sort: Date Found</option>
            <option value="posted_date">Sort: Posted Date</option>
            <option value="deadline">Sort: Deadline</option>
            <option value="match_level">Sort: Match Level</option>
            <option value="company_name">Sort: Company</option>
          </select>
          <select
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              setPage(1);
            }}
          >
            <option value="desc">↓ Newest First</option>
            <option value="asc">↑ Oldest First</option>
          </select>
          <button
            onClick={clearFilters}
            className="border rounded-lg px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200"
          >
            Clear
          </button>
          <span className="text-sm text-gray-500">{pagination.total} jobs</span>
        </div>

        {/* Main Content */}
        <div className="flex gap-4">
          {/* Jobs Table */}
          <div className="flex-1 bg-white rounded-lg border overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-gray-500">
                Loading jobs...
              </div>
            ) : (
              <>
                <div className="overflow-auto max-h-[550px]">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                          #
                        </th>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                          Job Title
                        </th>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                          Company
                        </th>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                          City
                        </th>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                          Match
                        </th>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                          Status
                        </th>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">
                          Deadline
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map((job, index) => (
                        <tr
                          key={job.id}
                          onClick={() => {
                            setSelectedJob(job);
                            setNotes(job.notes || "");
                            setAppliedDate(job.applied_date || "");
                          }}
                          className={`border-t cursor-pointer hover:bg-blue-50 transition-colors
                            ${selectedJob?.id === job.id ? "bg-blue-50" : ""}`}
                        >
                          <td className="px-4 py-3 text-gray-400">
                            {(page - 1) * pagination.limit + index + 1}
                          </td>
                          <td className="px-4 py-3 font-medium text-gray-800">
                            {job.job_title}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {job.company_name}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {job.city}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium
                              ${
                                job.match_level === "strong"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {job.match_level === "strong"
                                ? "🟢 Strong"
                                : "🟡 Partial"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium
                              ${STATUS_COLORS[job.status] || "bg-gray-100 text-gray-700"}`}
                            >
                              {STATUS_LABELS[job.status] || job.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-500">
                            {job.deadline || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {jobs.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      No jobs found matching your filters
                    </div>
                  )}
                </div>

                {/* Pagination */}
                <div className="border-t px-4 py-3 flex items-center justify-between bg-white">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50"
                  >
                    ← Previous
                  </button>
                  <div className="flex gap-1">
                    {Array.from(
                      { length: pagination.total_pages },
                      (_, i) => i + 1,
                    )
                      .filter(
                        (p) =>
                          p === 1 ||
                          p === pagination.total_pages ||
                          (p >= page - 2 && p <= page + 2),
                      )
                      .map((p, i, arr) => (
                        <React.Fragment key={p}>
                          {i > 0 && arr[i - 1] !== p - 1 && (
                            <span className="px-2 py-2 text-gray-400">...</span>
                          )}
                          <button
                            onClick={() => setPage(p)}
                            className={`px-3 py-2 text-sm border rounded-lg
                              ${
                                page === p
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "hover:bg-gray-50"
                              }`}
                          >
                            {p}
                          </button>
                        </React.Fragment>
                      ))}
                  </div>
                  <button
                    onClick={() =>
                      setPage((p) => Math.min(pagination.total_pages, p + 1))
                    }
                    disabled={page === pagination.total_pages}
                    className="px-4 py-2 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50"
                  >
                    Next →
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Job Detail Panel */}
          {selectedJob && (
            <div className="w-96 bg-white rounded-lg border p-4 overflow-auto max-h-[650px]">
              <div className="flex justify-between items-start mb-3">
                <h2 className="font-bold text-gray-800 text-lg leading-tight">
                  {selectedJob.job_title}
                </h2>
                <button
                  onClick={() => setSelectedJob(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl ml-2"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <p>
                  🏢 <strong>{selectedJob.company_name}</strong>
                </p>
                <p>
                  📍 {selectedJob.city}, {selectedJob.country}
                </p>
                {selectedJob.posted_date && (
                  <p>📅 Posted: {selectedJob.posted_date}</p>
                )}
                {selectedJob.deadline && (
                  <p>⏰ Deadline: {selectedJob.deadline}</p>
                )}
                {selectedJob.job_type && <p>💼 {selectedJob.job_type}</p>}
                {selectedJob.working_hours && (
                  <p>🕐 {selectedJob.working_hours}</p>
                )}
                {selectedJob.education_required && (
                  <p>🎓 {selectedJob.education_required}</p>
                )}
                {selectedJob.languages_required && (
                  <p>🌍 Languages: {selectedJob.languages_required}</p>
                )}
                {selectedJob.driving_license_required !== null && (
                  <p>
                    🚗 Driving License:{" "}
                    {selectedJob.driving_license_required
                      ? "Required"
                      : "Not Required"}
                  </p>
                )}
                {selectedJob.salary && <p>💰 {selectedJob.salary}</p>}
              </div>

              {selectedJob.must_have_skills && (
                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    ✅ Must Have Skills:
                  </p>
                  <p className="text-sm text-gray-600">
                    {selectedJob.must_have_skills}
                  </p>
                </div>
              )}

              {selectedJob.nice_to_have_skills && (
                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    ⭐ Nice to Have:
                  </p>
                  <p className="text-sm text-gray-600">
                    {selectedJob.nice_to_have_skills}
                  </p>
                </div>
              )}

              {selectedJob.matched_skills && (
                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    🎯 Your Matched Skills:
                  </p>
                  <p className="text-sm text-green-600">
                    {selectedJob.matched_skills}
                  </p>
                </div>
              )}

              {/* Notes */}
              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-1">
                  📝 Notes:
                </p>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  rows={3}
                  placeholder="Add your notes here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {/* Applied Date */}
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-1">
                  📅 Applied Date:
                </p>
                <input
                  type="date"
                  className="border rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-300"
                  value={appliedDate}
                  onChange={(e) => setAppliedDate(e.target.value)}
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={selectedJob.job_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-600 text-white text-center px-3 py-2 rounded-lg text-sm hover:bg-blue-700 col-span-2"
                >
                  🔗 Apply Now
                </a>
                <button
                  onClick={() =>
                    updateJobStatus(selectedJob.id, selectedJob.status)
                  }
                  className="bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 col-span-2"
                >
                  💾 Save Notes & Date
                </button>
                {Object.entries(STATUS_LABELS)
                  .filter(([val]) => val !== "not_applied")
                  .map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => updateJobStatus(selectedJob.id, val)}
                      className={`px-3 py-2 rounded-lg text-sm border hover:opacity-80
                        ${
                          selectedJob.status === val
                            ? "bg-gray-800 text-white"
                            : "bg-white text-gray-700"
                        }`}
                    >
                      {label}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Job Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[600px] max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">
                ➕ Add Job Manually
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Job Title *
                </label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="e.g. Java Developer"
                  value={newJob.job_title}
                  onChange={(e) =>
                    setNewJob({ ...newJob, job_title: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Company Name *
                </label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="e.g. Ericsson"
                  value={newJob.company_name}
                  onChange={(e) =>
                    setNewJob({ ...newJob, company_name: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Job URL
                </label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="https://..."
                  value={newJob.job_url}
                  onChange={(e) =>
                    setNewJob({ ...newJob, job_url: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  City
                </label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="e.g. Stockholm"
                  value={newJob.city}
                  onChange={(e) =>
                    setNewJob({ ...newJob, city: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Match Level
                </label>
                <select
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  value={newJob.match_level}
                  onChange={(e) =>
                    setNewJob({ ...newJob, match_level: e.target.value })
                  }
                >
                  <option value="strong">🟢 Strong</option>
                  <option value="partial">🟡 Partial</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Posted Date
                </label>
                <input
                  type="date"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  value={newJob.posted_date}
                  onChange={(e) =>
                    setNewJob({ ...newJob, posted_date: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Deadline
                </label>
                <input
                  type="date"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  value={newJob.deadline}
                  onChange={(e) =>
                    setNewJob({ ...newJob, deadline: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Job Type
                </label>
                <select
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  value={newJob.job_type}
                  onChange={(e) =>
                    setNewJob({ ...newJob, job_type: e.target.value })
                  }
                >
                  <option value="">Select...</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Salary
                </label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="e.g. 50,000 SEK"
                  value={newJob.salary}
                  onChange={(e) =>
                    setNewJob({ ...newJob, salary: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Matched Skills
                </label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="e.g. Java, Spring Boot, Docker"
                  value={newJob.matched_skills}
                  onChange={(e) =>
                    setNewJob({ ...newJob, matched_skills: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Languages Required
                </label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="e.g. English, Swedish"
                  value={newJob.languages_required}
                  onChange={(e) =>
                    setNewJob({ ...newJob, languages_required: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700">
                  Notes
                </label>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  rows={3}
                  placeholder="Any notes about this job..."
                  value={newJob.notes}
                  onChange={(e) =>
                    setNewJob({ ...newJob, notes: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="driving"
                  checked={newJob.driving_license_required}
                  onChange={(e) =>
                    setNewJob({
                      ...newJob,
                      driving_license_required: e.target.checked,
                    })
                  }
                />
                <label htmlFor="driving" className="text-sm text-gray-700">
                  🚗 Driving License Required
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button
                onClick={addManualJob}
                disabled={adding}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {adding ? "Adding..." : "➕ Add Job"}
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 border px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
