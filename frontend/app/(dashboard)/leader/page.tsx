"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { Team } from "../../types";

export default function LeaderTeamPage() {
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMyTeam() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/api/teams/my");
        setTeam(res.data.data.team);
      } catch (err: unknown) {
        setError(
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
            "Failed to load team"
        );
      } finally {
        setLoading(false);
      }
    }
    fetchMyTeam();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-400 text-sm">Loading your team…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-6 py-4 text-sm max-w-sm text-center">
          {error}
        </div>
      </div>
    );
  }

  if (!team) return null;

  const members = Array.isArray(team.members) ? team.members : [];

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto">
        {/* Team Header */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{team.name}</h1>
              <p className="text-slate-400 text-sm mt-1">{team.department} · Batch {team.batchYear}</p>
            </div>
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${team.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
              {team.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          {team.description && (
            <p className="text-slate-500 text-sm mt-3">{team.description}</p>
          )}
        </div>

        {/* Members */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Team Members <span className="text-slate-400 font-normal text-sm">({members.length})</span>
          </h2>
          {members.length === 0 ? (
            <p className="text-slate-400 text-sm">No members in this team yet.</p>
          ) : (
            <div className="space-y-3">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm flex-shrink-0">
                    {m.student?.user?.name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 text-sm truncate">{m.student?.user?.name}</p>
                    <p className="text-xs text-slate-400">{m.student?.registerNo} · Year {m.student?.year}{m.student?.section ? ` · ${m.student.section}` : ""}</p>
                  </div>
                  <p className="text-xs text-slate-400">{m.student?.user?.email}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
