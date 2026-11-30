"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "../../../lib/api";
import type { Team, Student } from "../../../types";

interface CreateTeamForm {
  name: string;
  description: string;
  batchYear: string;
  department: string;
  leaderId: string;
}

const EMPTY_FORM: CreateTeamForm = {
  name: "", description: "", batchYear: "2024", department: "", leaderId: "",
};

export default function AdminTeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateTeamForm>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [addMemberTeamId, setAddMemberTeamId] = useState<number | null>(null);
  const [addStudentId, setAddStudentId] = useState("");
  const [memberError, setMemberError] = useState("");

  const fetchTeams = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/teams");
      setTeams(res.data.data.teams);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to load teams");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStudents = useCallback(async () => {
    try {
      const res = await api.get("/api/students");
      setStudents(res.data.data.students);
    } catch {
      // non-critical
    }
  }, []);

  useEffect(() => { fetchTeams(); fetchStudents(); }, [fetchTeams, fetchStudents]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);
    try {
      await api.post("/api/teams", {
        name: form.name,
        description: form.description || undefined,
        batchYear: Number(form.batchYear),
        department: form.department,
        leaderId: Number(form.leaderId),
      });
      setShowForm(false);
      setForm(EMPTY_FORM);
      fetchTeams();
    } catch (err: unknown) {
      setFormError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to create team");
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      await api.delete(`/api/teams/${id}`);
      setDeleteId(null);
      fetchTeams();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to delete team");
    }
  }

  async function handleAddMember() {
    if (!addMemberTeamId || !addStudentId) return;
    setMemberError("");
    try {
      await api.post(`/api/teams/${addMemberTeamId}/members`, { studentId: Number(addStudentId) });
      setAddMemberTeamId(null);
      setAddStudentId("");
      fetchTeams();
    } catch (err: unknown) {
      setMemberError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to add member");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Teams</h1>
            <p className="text-slate-500 text-sm mt-1">Manage all project teams</p>
          </div>
          <button
            onClick={() => { setShowForm(true); setFormError(""); setForm(EMPTY_FORM); }}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            + Create Team
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Teams Grid */}
        {loading ? (
          <div className="text-center text-slate-400 text-sm py-20">Loading…</div>
        ) : teams.length === 0 ? (
          <div className="text-center text-slate-400 text-sm py-20">No teams yet.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map((team) => (
              <div key={team.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-slate-800">{team.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{team.department} · {team.batchYear}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${team.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                    {team.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                {team.description && (
                  <p className="text-sm text-slate-500 mb-3 line-clamp-2">{team.description}</p>
                )}
                <div className="text-xs text-slate-500 mb-4 space-y-1">
                  <div>👑 Leader: <span className="font-medium text-slate-700">{team.leader?.name}</span></div>
                  <div>👥 Members: <span className="font-medium text-slate-700">{typeof team.members === "number" ? team.members : (team.members as unknown[])?.length ?? 0}</span></div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setAddMemberTeamId(team.id); setMemberError(""); setAddStudentId(""); }}
                    className="flex-1 text-xs border border-indigo-200 text-indigo-600 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors font-medium"
                  >
                    Add Member
                  </button>
                  <button
                    onClick={() => setDeleteId(team.id)}
                    className="text-xs border border-red-200 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Team Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Create New Team</h2>
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 mb-4 text-sm">
                {formError}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-3">
              {[
                { label: "Team Name", key: "name", type: "text" },
                { label: "Description (optional)", key: "description", type: "text" },
                { label: "Department", key: "department", type: "text" },
                { label: "Batch Year", key: "batchYear", type: "number" },
                { label: "Leader User ID", key: "leaderId", type: "number" },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                  <input
                    type={type}
                    value={form[key as keyof CreateTeamForm]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    required={key !== "description"}
                  />
                </div>
              ))}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {formLoading ? "Creating…" : "Create Team"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {addMemberTeamId !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Add Member to Team</h2>
            {memberError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 mb-3 text-sm">
                {memberError}
              </div>
            )}
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-600 mb-1">Select Student</label>
              <select
                value={addStudentId}
                onChange={(e) => setAddStudentId(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <option value="">— Select a student —</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.user?.name} ({s.registerNo})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleAddMember}
                disabled={!addStudentId}
                className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                Add Member
              </button>
              <button
                onClick={() => setAddMemberTeamId(null)}
                className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >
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
            <h2 className="text-lg font-bold text-slate-900 mb-2">Delete Team?</h2>
            <p className="text-slate-500 text-sm mb-6">
              This will delete the team and all its member associations. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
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
