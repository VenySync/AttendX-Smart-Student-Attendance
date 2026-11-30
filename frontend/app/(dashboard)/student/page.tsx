"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { Team, Project } from "../../types";

const STATUS_COLOR: Record<string, string> = {
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  REVISION_REQUESTED: "bg-orange-100 text-orange-700",
  PENDING: "bg-yellow-100 text-yellow-700",
};

export default function StudentDashboardPage() {
  const [team, setTeam] = useState<Team | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [teamError, setTeamError] = useState("");
  const [projectError, setProjectError] = useState("");

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [teamRes, projRes] = await Promise.allSettled([
        api.get("/api/teams/my"),
        api.get("/api/projects/my"),
      ]);
      if (teamRes.status === "fulfilled") setTeam(teamRes.value.data.data.team);
      else setTeamError("You are not assigned to a team yet.");
      if (projRes.status === "fulfilled") setProject(projRes.value.data.data.project);
      else setProjectError("No project assigned to your team yet.");
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-400 text-sm">Loading…</p>
    </div>
  );

  const members = Array.isArray(team?.members) ? team!.members : [];
  const abstracts = Array.isArray(project?.abstracts) ? project!.abstracts! : [];

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">View your team, project, and abstracts</p>
        </div>

        {/* Team */}
        {teamError ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 text-center">
            <p className="text-slate-400 text-sm">{teamError}</p>
          </div>
        ) : team ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                {team.name[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{team.name}</h2>
                <p className="text-slate-400 text-sm">{team.department} · Batch {team.batchYear}</p>
              </div>
            </div>
            <div className="text-sm text-slate-500 mb-4">
              👑 Group Leader: <span className="font-medium text-slate-700">{team.leader?.name}</span>
            </div>
            <div className="border-t border-slate-50 pt-4">
              <p className="text-sm font-medium text-slate-600 mb-3">Team Members ({members.length})</p>
              <div className="space-y-2">
                {members.map(m => (
                  <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-xs flex-shrink-0">
                      {m.student?.user?.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{m.student?.user?.name}</p>
                      <p className="text-xs text-slate-400">{m.student?.registerNo}</p>
                    </div>
                    <p className="text-xs text-slate-400 hidden sm:block">Year {m.student?.year}{m.student?.section ? ` · ${m.student.section}` : ""}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* Project */}
        {projectError ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 text-center">
            <p className="text-slate-400 text-sm">{projectError}</p>
          </div>
        ) : project ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-800">Team Project</h2>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${project.isCompleted ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                {project.isCompleted ? "Completed" : "In Progress"}
              </span>
            </div>
            <p className="text-xl font-bold text-slate-900 mb-1">{project.title}</p>
            {project.domain && <p className="text-sm text-indigo-600 font-medium mb-3">{project.domain}</p>}
            {project.description && <p className="text-slate-500 text-sm">{project.description}</p>}
          </div>
        ) : null}

        {/* Abstracts */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">
            Project Abstracts
            <span className="ml-2 text-xs font-normal text-slate-400">({abstracts.length})</span>
          </h2>
          {abstracts.length === 0 ? (
            <p className="text-slate-400 text-sm">No abstracts submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {abstracts.map(a => (
                <div key={a.id} className="border border-slate-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="font-medium text-slate-800">{a.title}</span>
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">v{a.version}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[a.status]}`}>{a.status}</span>
                  </div>
                  <p className="text-slate-600 text-sm">{a.content}</p>
                  {a.reviewNote && a.status !== "PENDING" && (
                    <div className="mt-2 bg-slate-50 rounded-lg px-3 py-2 text-xs text-slate-500">
                      <span className="font-medium">Feedback:</span> {a.reviewNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
