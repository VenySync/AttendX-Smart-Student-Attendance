"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "../../../lib/api";
import type { Abstract, Project } from "../../../types";

const STATUS_OPTIONS = ["PENDING", "APPROVED", "REJECTED", "REVISION_REQUESTED"] as const;

const STATUS_COLOR: Record<string, string> = {
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  REVISION_REQUESTED: "bg-orange-100 text-orange-700",
  PENDING: "bg-yellow-100 text-yellow-700",
};

interface AbstractWithProject extends Abstract {
  project?: {
    id: number;
    title: string;
    groupId: number;
    group?: { id: number; name: string; department: string };
  };
}

export default function AdminAbstractsPage() {
  const [abstracts, setAbstracts] = useState<AbstractWithProject[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", projectId: "", fileUrl: "" });
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [reviewing, setReviewing] = useState<AbstractWithProject | null>(null);
  const [reviewStatus, setReviewStatus] = useState("");
  const [reviewNote, setReviewNote] = useState("");

  const fetchAbstracts = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await api.get("/api/abstracts");
      setAbstracts(res.data.data.abstracts);
    } catch (e: unknown) {
      setError((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to load");
    } finally { setLoading(false); }
  }, []);

  const fetchProjects = useCallback(async () => {
    try { const res = await api.get("/api/projects"); setProjects(res.data.data.projects); } catch { /* non-critical */ }
  }, []);

  useEffect(() => { fetchAbstracts(); fetchProjects(); }, [fetchAbstracts, fetchProjects]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault(); setFormError(""); setFormLoading(true);
    try {
      await api.post("/api/abstracts", {
        title: form.title, content: form.content,
        projectId: Number(form.projectId),
        fileUrl: form.fileUrl || undefined,
      });
      setShowForm(false); setForm({ title: "", content: "", projectId: "", fileUrl: "" }); fetchAbstracts();
    } catch (e: unknown) {
      setFormError((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to create");
    } finally { setFormLoading(false); }
  }

  async function handleReview() {
    if (!reviewing) return;
    try {
      await api.patch(`/api/abstracts/${reviewing.id}`, { status: reviewStatus, reviewNote: reviewNote || undefined });
      setReviewing(null); fetchAbstracts();
    } catch (e: unknown) {
      setError((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to update");
    }
  }

  async function handleDelete(id: number) {
    try { await api.delete(`/api/abstracts/${id}`); setDeleteId(null); fetchAbstracts(); }
    catch (e: unknown) { setError((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed"); }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Abstracts</h1>
            <p className="text-slate-500 text-sm mt-1">Review and manage project abstracts</p>
          </div>
          <button onClick={() => { setShowForm(true); setFormError(""); }}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors">
            + Add Abstract
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>}

        {loading ? (
          <div className="text-center text-slate-400 py-20 text-sm">Loading…</div>
        ) : abstracts.length === 0 ? (
          <div className="text-center text-slate-400 py-20 text-sm">No abstracts yet.</div>
        ) : (
          <div className="space-y-3">
            {abstracts.map(a => (
              <div key={a.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-slate-800">{a.title}</span>
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">v{a.version}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[a.status]}`}>{a.status}</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {a.project?.group?.name ?? "—"} · {a.project?.title ?? "—"}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => { setReviewing(a); setReviewStatus(a.status); setReviewNote(a.reviewNote ?? ""); }}
                      className="text-xs border border-indigo-200 text-indigo-600 px-3 py-1 rounded-lg hover:bg-indigo-50 font-medium">
                      Review
                    </button>
                    <button onClick={() => setDeleteId(a.id)}
                      className="text-xs border border-red-200 text-red-500 px-3 py-1 rounded-lg hover:bg-red-50 font-medium">
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-slate-600 text-sm line-clamp-3">{a.content}</p>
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

      {/* Create Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Add Abstract</h2>
            {formError && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 mb-4 text-sm">{formError}</div>}
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Abstract Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Assign to Project *</label>
                <select value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })} required
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                  <option value="">— Select a project —</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.title} ({p.group?.name})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Content *</label>
                <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required rows={5}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">File URL (optional)</label>
                <input type="url" value={form.fileUrl} onChange={e => setForm({ ...form, fileUrl: e.target.value })}
                  placeholder="https://…"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={formLoading}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                  {formLoading ? "Creating…" : "Create Abstract"}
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

      {/* Review Modal */}
      {reviewing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Review Abstract</h2>
            <p className="text-slate-400 text-sm mb-4">{reviewing.title} · v{reviewing.version}</p>
            <div className="mb-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
              <select value={reviewStatus} onChange={e => setReviewStatus(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-600 mb-1">Review Note (optional)</label>
              <textarea value={reviewNote} onChange={e => setReviewNote(e.target.value)} rows={3}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none" />
            </div>
            <div className="flex gap-3">
              <button onClick={handleReview}
                className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors">
                Save Review
              </button>
              <button onClick={() => setReviewing(null)}
                className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="text-3xl mb-3">⚠️</div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Delete Abstract?</h2>
            <p className="text-slate-500 text-sm mb-6">This version will be permanently deleted.</p>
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
