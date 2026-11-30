"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "../../../lib/api";
import type { Project, Team } from "../../../types";

interface CreateProjectForm {
  title: string;
  description: string;
  domain: string;
  groupId: string;
  startDate: string;
  endDate: string;
}

const EMPTY_FORM: CreateProjectForm = {
  title: "", description: "", domain: "", groupId: "", startDate: "", endDate: "",
};

const STATUS_COLOR: Record<string, string> = {
  true: "bg-green-100 text-green-700",
  false: "bg-yellow-100 text-yellow-700",
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateProjectForm>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await api.get("/api/projects");
      setProjects(res.data.data.projects);
    } catch (e: unknown) {
      setError((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to load");
    } finally { setLoading(false); }
  }, []);

  const fetchTeams = useCallback(async () => {
    try { const res = await api.get("/api/teams"); setTeams(res.data.data.teams); } catch { /* non-critical */ }
  }, []);

  useEffect(() => { fetchProjects(); fetchTeams(); }, [fetchProjects, fetchTeams]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault(); setFormError(""); setFormLoading(true);
    try {
      await api.post("/api/projects", {
        title: form.title,
        description: form.description || undefined,
        domain: form.domain || undefined,
        groupId: Number(form.groupId),
        startDate: form.startDate || undefined,
        endDate: form.endDate || undefined,
      });
      setShowForm(false); setForm(EMPTY_FORM); fetchProjects();
    } catch (e: unknown) {
      setFormError((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to create");
    } finally { setFormLoading(false); }
  }

  async function handleDelete(id: number) {
    try { await api.delete(`/api/projects/${id}`); setDeleteId(null); fetchProjects(); }
    catch (e: unknown) { setError((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to delete"); }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
            <p className="text-slate-500 text-sm mt-1">Manage all team projects</p>
          </div>
          <button onClick={() => { setShowForm(true); setFormError(""); setForm(EMPTY_FORM); }}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors">
            + New Project
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>}

        {loading ? (
          <div className="text-center text-slate-400 py-20 text-sm">Loading…</div>
        ) : projects.length === 0 ? (
          <div className="text-center text-slate-400 py-20 text-sm">No projects yet.</div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {["Title", "Domain", "Team", "Status", "Abstracts", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-slate-500 font-medium text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {projects.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800">{p.title}</td>
                    <td className="px-4 py-3 text-slate-500">{p.domain ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{p.group?.name ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[String(p.isCompleted)]}`}>
                        {p.isCompleted ? "Completed" : "In Progress"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {typeof p.abstracts === "number" ? p.abstracts : (p.abstracts?.length ?? 0)}
                    </td>
                    <td className="px-4 py-3 flex gap-3">
                      <button onClick={() => setSelected(p)} className="text-indigo-500 hover:text-indigo-700 text-xs font-medium">View</button>
                      <button onClick={() => setDeleteId(p.id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Create New Project</h2>
            {formError && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 mb-4 text-sm">{formError}</div>}
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Project Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Assign to Team *</label>
                <select value={form.groupId} onChange={e => setForm({ ...form, groupId: e.target.value })} required
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                  <option value="">— Select a team —</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name} ({t.department})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Domain</label>
                  <input type="text" value={form.domain} onChange={e => setForm({ ...form, domain: e.target.value })}
                    placeholder="e.g. Web, Mobile"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Start Date</label>
                  <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={formLoading}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                  {formLoading ? "Creating…" : "Create Project"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-lg font-bold text-slate-900">{selected.title}</h2>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex gap-2"><span className="text-slate-500 w-24 flex-shrink-0">Team:</span><span className="font-medium">{selected.group?.name}</span></div>
              <div className="flex gap-2"><span className="text-slate-500 w-24 flex-shrink-0">Department:</span><span>{selected.group?.department}</span></div>
              <div className="flex gap-2"><span className="text-slate-500 w-24 flex-shrink-0">Domain:</span><span>{selected.domain ?? "—"}</span></div>
              <div className="flex gap-2"><span className="text-slate-500 w-24 flex-shrink-0">Status:</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[String(selected.isCompleted)]}`}>
                  {selected.isCompleted ? "Completed" : "In Progress"}
                </span>
              </div>
              {selected.description && (
                <div><span className="text-slate-500 block mb-1">Description:</span><p className="text-slate-700 bg-slate-50 rounded-lg p-3">{selected.description}</p></div>
              )}
              {Array.isArray(selected.abstracts) && selected.abstracts.length > 0 && (
                <div>
                  <span className="text-slate-500 block mb-2">Abstracts ({selected.abstracts.length}):</span>
                  <div className="space-y-2">
                    {selected.abstracts.map(a => (
                      <div key={a.id} className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium text-slate-700">{a.title}</span>
                          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">v{a.version}</span>
                        </div>
                        <p className="text-slate-500 text-xs line-clamp-2">{a.content}</p>
                        <span className={`text-xs mt-1 inline-block px-2 py-0.5 rounded-full font-medium ${
                          a.status === "APPROVED" ? "bg-green-100 text-green-700" :
                          a.status === "REJECTED" ? "bg-red-100 text-red-700" :
                          a.status === "REVISION_REQUESTED" ? "bg-orange-100 text-orange-700" :
                          "bg-yellow-100 text-yellow-700"
                        }`}>{a.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button onClick={() => setSelected(null)}
              className="mt-4 w-full border border-slate-200 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="text-3xl mb-3">⚠️</div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Delete Project?</h2>
            <p className="text-slate-500 text-sm mb-6">This will delete the project and all its abstracts. Cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">Delete</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
