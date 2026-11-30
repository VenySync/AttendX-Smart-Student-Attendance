"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { Team } from "../../types";

export default function StudentTeamPage() {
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
            "You are not assigned to a team yet."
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
        <p className="text-slate-400 text-sm">Loading…</p>
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-2xl mx-auto text-center pt-20">
          <div className="text-5xl mb-4">📋</div>
          <h2 className="text-xl font-semibold text-slate-700 mb-2">No Team Assigned</h2>
          <p className="text-slate-400 text-sm">{error || "Contact your administrator to get assigned to a team."}</p>
        </div>
      </div>
    );
  }

  const members = Array.isArray(team.members) ? team.members : [];

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto">
        <p className="text-sm text-slate-400 mb-4">My Team</p>

        {/* Team Card */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
              {team.name[0]}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{team.name}</h1>
              <p className="text-slate-400 text-sm">{team.department} · Batch {team.batchYear}</p>
            </div>
          </div>
          {team.description && <p className="text-slate-500 text-sm">{team.description}</p>}
          <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2 text-sm text-slate-500">
            <span>👑</span>
            <span>Group Leader: <span className="font-medium text-slate-700">{team.leader?.name}</span></span>
          </div>
        </div>

        {/* Members */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">
            Team Members
            <span className="ml-2 text-xs font-normal text-slate-400">({members.length})</span>
          </h2>
          {members.length === 0 ? (
            <p className="text-slate-400 text-sm">No other members assigned yet.</p>
          ) : (
            <div className="space-y-2">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm flex-shrink-0">
                    {m.student?.user?.name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{m.student?.user?.name}</p>
                    <p className="text-xs text-slate-400">{m.student?.registerNo}</p>
                  </div>
                  <p className="text-xs text-slate-400 hidden sm:block">
                    Year {m.student?.year}{m.student?.section ? ` · ${m.student.section}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
