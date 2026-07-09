"use client";

import { useEffect, useMemo, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import type { GPRSurvey } from "@/types/survey";

export default function Home() {
  const [records, setRecords] = useState<GPRSurvey[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const savedRecords = JSON.parse(localStorage.getItem("gprSurveys") || "[]");
    setRecords(savedRecords);
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const crewText = Array.isArray(record.crewMembers)
        ? record.crewMembers.join(" ")
        : record.crewMembers || "";

      const searchableText = `
        ${record.projectName}
        ${record.siteLocation}
        ${record.surveyDate}
        ${record.gridNumber}
        ${record.weather}
        ${crewText}
        ${record.status}
      `.toLowerCase();

      const matchesSearch = searchableText.includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "All" || (record.status || "Draft") === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [records, searchTerm, statusFilter]);

  const completedCount = records.filter(
    (record) => record.status === "Completed"
  ).length;

  const needsReviewCount = records.filter(
    (record) => record.status === "Needs Review"
  ).length;

  const gpsTaggedCount = records.filter(
    (record) => record.latitude && record.longitude
  ).length;

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b bg-slate-950 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">
              Field Operations
            </p>
            <h1 className="mt-1 text-3xl font-bold">GPR Field Notes</h1>
            <p className="mt-1 text-sm text-slate-300">
              Survey records, GPS points, photos, and field observations.
            </p>
          </div>

          <a
            href="/gpr/new"
            className="rounded-xl bg-white px-5 py-3 text-center font-semibold text-slate-950 hover:bg-slate-200"
          >
            + New GPR Survey
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-7xl p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <StatCard title="Total Records" value={records.length} />
          <StatCard title="Completed" value={completedCount} />
          <StatCard title="Needs Review" value={needsReviewCount} />
          <StatCard title="GPS Tagged" value={gpsTaggedCount} />
        </div>

        <div className="mt-6 rounded-2xl border bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="rounded-xl border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500 md:col-span-2"
              placeholder="Search project, site, grid, weather, crew..."
            />

            <select
              aria-label="Filter records by status"
              title="Filter records by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-slate-300 bg-white p-3 text-slate-900"
            >
              <option>All</option>
              <option>Draft</option>
              <option>Completed</option>
              <option>Needs Review</option>
              <option>Processed</option>
            </select>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold">Survey Records</h2>
              <p className="text-sm text-slate-500">
                Showing {filteredRecords.length} of {records.length} records
              </p>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed p-8 text-center text-slate-500">
              No matching GPR records found.
            </div>
          ) : (
            <div className="mt-5 overflow-hidden rounded-xl border">
              <table className="w-full border-collapse text-left">
                <thead className="bg-slate-50 text-sm text-slate-600">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Project</th>
                    <th className="p-4">Site</th>
                    <th className="p-4">Grid</th>
                    <th className="p-4">Media</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRecords.map((record) => (
                    <tr
                      key={record.id}
                      className="cursor-pointer border-t hover:bg-slate-50"
                      onClick={() => {
                        window.location.href = `/gpr/${record.id}`;
                      }}
                    >
                      <td className="p-4">{record.surveyDate || "—"}</td>

                      <td className="p-4">
                        <p className="font-semibold">
                          {record.projectName || "Untitled"}
                        </p>
                        <p className="text-sm text-slate-500">
                          Weather: {record.weather || "—"}
                        </p>
                      </td>

                      <td className="p-4">{record.siteLocation || "—"}</td>
                      <td className="p-4">{record.gridNumber || "—"}</td>

                      <td className="p-4">
                        <div className="flex gap-2 text-sm">
                          <span className="rounded-full border px-3 py-1">
                            GPS{" "}
                            {record.latitude && record.longitude ? "Yes" : "No"}
                          </span>
                          <span className="rounded-full border px-3 py-1">
                            Photos {record.photos?.length || 0}
                          </span>
                        </div>
                      </td>

                      <td className="p-4">
                        <StatusBadge status={record.status || "Draft"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
    </div>
  );
}