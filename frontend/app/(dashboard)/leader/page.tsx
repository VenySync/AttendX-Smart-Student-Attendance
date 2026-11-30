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

export default function LeaderDashboardPage() {
  const [team, setTeam] = useState<Team | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ description: "", domain: "", isCompleted: false });
  const [editError, setEditError] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoading(true); setError("");
      try {
        const [teamRes, projRes] = await Promise.allSettled([
          api.get("/api/teams/my"),
          api.get("/api/projects/my"),
        ]);
        if (teamRes.status === "fulfilled") setTeam(teamRes.value.data.data.team);
        if (projRes.status === "fulfilled") {
          const p = projRes.value.data.data.project;
          setProject(p);
          setEditForm({ description: p.description ?? "", domain: p.domain ?? "", isCompleted: p.isCompleted ?? false });
        }
      } catch {
        setError("Failed to load your team data.");
      } finally { setLoading(false); }
    }
    fetchData();
  }, []);

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault(); if (!project) return;
    setEditError(""); setEditLoading(true);
    try {
      const res = await api.patch(`/api/projects/${project.id}`, {
        description: editForm.description || undefined,
        domain: editForm.domain || undefined,
        isCompleted: editForm.isCompleted,
      });
      setProject(res.data.data.project);
      setEditing(false); setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: unknown) {
      setEditError((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to save");
    } finally { setEditLoading(false); }
  }

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-400 text-sm">Loading your dashboard…</p>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-6 py-4 text-sm max-w-sm text-center">{error}</div>
    </div>
  );

  const members = Array.isArray(team?.members) ? team!.members : [];
  const abstracts = Array.isArray(project?.abstracts) ? project!.abstracts! : [];

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Group Leader Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">View and update your team's project details</p>
        </div>

        {saved && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">
            ✅ Product details saved successfully.
          </div>
        )}

        {/* Team Info */}
        {team && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-800">My Team</h2>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${team.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                {team.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="text-xl font-bold text-slate-900 mb-1">{team.name}</p>
            <p className="text-slate-400 text-sm">{team.department} · Batch {team.batchYear}</p>
            {team.description && <p className="text-slate-500 text-sm mt-2">{team.description}</p>}
            <div className="mt-4 pt-4 border-t border-slate-50">
              <p className="text-sm text-slate-500 mb-3">Members ({members.length})</p>
              <div className="flex flex-wrap gap-2">
                {members.map(m => (
                  <div key={m.id} className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-1.5">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs flex-shrink-0">
                      {m.student?.user?.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <span className="text-sm text-slate-700">{m.student?.user?.name}</span>
                    <span className="text-xs text-slate-400">{m.student?.registerNo}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Project + Product Details */}
        {project ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-800">Project & Product Details</h2>
              {!editing && (
                <button onClick={() => { setEditing(true); setEditError(""); }}
                  className="text-xs border border-indigo-200 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-50 font-medium">
                  Edit Details
                </button>
              )}
            </div>

            {!editing ? (
              <div className="space-y-3 text-sm">
                <div className="flex gap-2"><span className="text-slate-500 w-24 flex-shrink-0">Title:</span><span className="font-medium text-slate-800">{project.title}</span></div>
                <div className="flex gap-2"><span className="text-slate-500 w-24 flex-shrink-0">Domain:</span><span>{project.domain ?? <em className="text-slate-400">Not set</em>}</span></div>
                <div className="flex gap-2 items-center"><span className="text-slate-500 w-24 flex-shrink-0">Stage:</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${project.isCompleted ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {project.isCompleted ? "Completed" : "In Progress"}
                  </span>
                </div>
                {project.description && (
                  <div><span className="text-slate-500 block mb-1">Description:</span>
                    <p className="bg-slate-50 rounded-lg p-3 text-slate-700">{project.description}</p>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSaveProduct} className="space-y-3">
                {editError && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-sm">{editError}</div>}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Product Domain</label>
                  <input type="text" value={editForm.domain} onChange={e => setEditForm({ ...editForm, domain: e.target.value })}
                    placeholder="e.g. Web, Mobile, IoT"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Product Description</label>
                  <textarea value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} rows={4}
                    placeholder="Describe your product…"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none" />
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="stage" checked={editForm.isCompleted}
                    onChange={e => setEditForm({ ...editForm, isCompleted: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded" />
                  <label htmlFor="stage" className="text-sm text-slate-700">Mark project as Completed</label>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={editLoading}
                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                    {editLoading ? "Saving…" : "Save Details"}
                  </button>
                  <button type="button" onClick={() => setEditing(false)}
                    className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-center">
            <p className="text-slate-400 text-sm">No project assigned to your team yet.</p>
          </div>
        )}

        {/* Abstracts */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">
            Submitted Abstracts
            <span className="ml-2 text-xs font-normal text-slate-400">({abstracts.length})</span>
          </h2>
          {abstracts.length === 0 ? (
            <p className="text-slate-400 text-sm">No abstracts submitted for your project yet.</p>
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
                  {a.reviewNote && (
                    <div className="mt-2 bg-slate-50 rounded-lg px-3 py-2 text-xs text-slate-500">
                      <span className="font-medium">Review note:</span> {a.reviewNote}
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
