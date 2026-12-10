import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Edit3,
  KeyRound,
  Plus,
  Power,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { formatIdentity, isUsernameAccount } from '../../lib/identity';
import {
  createMemberAccount,
  deleteMemberProfile,
  sendMemberPasswordReset,
  subscribeMembers,
  toggleMemberStatus,
  updateMemberProfile,
} from '../../services/members';
import type { UserProfile, UserRole, UserStatus } from '../../types';

export function AdminMembers() {
  const { profile: currentAdmin } = useAuth();
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [editingMember, setEditingMember] = useState<UserProfile | null>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('member');
  const [newStatus, setNewStatus] = useState<UserStatus>('active');

  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('member');
  const [editStatus, setEditStatus] = useState<UserStatus>('active');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsub = subscribeMembers(
        (items) => {
          setMembers(items);
          setLoading(false);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        }
      );
      return unsub;
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!editingMember) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingMember(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingMember]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.displayName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
    );
  }, [members, search]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentAdmin) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await createMemberAccount(
        {
          displayName: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
          status: newStatus,
        },
        currentAdmin.uid
      );
      setNotice(`Akun ${newEmail.trim()} berhasil dibuat.`);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('member');
      setNewStatus('active');
      setShowCreate(false);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/email-already-in-use') {
        setError('Username atau email tersebut sudah terdaftar di Firebase Authentication.');
      } else if (code === 'auth/weak-password') {
        setError('Password minimal 6 karakter.');
      } else {
        setError(`Gagal membuat akun: ${(err as Error).message}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (m: UserProfile) => {
    setEditingMember(m);
    setEditName(m.displayName);
    setEditRole(m.role);
    setEditStatus(m.status);
    setError(null);
    setNotice(null);
  };

  const handleEditSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateMemberProfile(editingMember.uid, {
        displayName: editName.trim(),
        role: editRole,
        status: editStatus,
      });
      setNotice(`Data akun ${editingMember.email} berhasil diperbarui.`);
      setEditingMember(null);
    } catch (err) {
      setError(`Gagal memperbarui akun: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (m: UserProfile) => {
    if (m.uid === currentAdmin?.uid) {
      setError('Anda tidak dapat menonaktifkan akun Anda sendiri.');
      return;
    }
    setError(null);
    setNotice(null);
    try {
      await toggleMemberStatus(m.uid, m.status);
      setNotice(
        `Status ${m.displayName} diubah menjadi ${m.status === 'active' ? 'Nonaktif' : 'Aktif'}.`
      );
    } catch (err) {
      setError(`Gagal mengubah status: ${(err as Error).message}`);
    }
  };

  const handleResetPassword = async (m: UserProfile) => {
    if (!window.confirm(`Kirim email reset password ke ${m.email}?`)) return;
    setError(null);
    setNotice(null);
    try {
      await sendMemberPasswordReset(m.email);
      setNotice(`Tautan reset password telah dikirim ke ${m.email}.`);
    } catch (err) {
      setError(`Gagal mengirim reset password: ${(err as Error).message}`);
    }
  };

  const handleDelete = async (m: UserProfile) => {
    if (m.uid === currentAdmin?.uid) {
      setError('Anda tidak dapat menghapus akun Anda sendiri.');
      return;
    }
    if (
      !window.confirm(
        `Hapus akun "${m.displayName}" (${m.email}) dari LMS? Pengguna tidak akan bisa masuk lagi.`
      )
    ) {
      return;
    }
    setError(null);
    setNotice(null);
    try {
      await deleteMemberProfile(m.uid);
      setNotice(`Akun ${m.email} berhasil dihapus dari sistem LMS.`);
    } catch (err) {
      setError(`Gagal menghapus akun: ${(err as Error).message}`);
    }
  };

  return (
    <DashboardLayout
      mode="admin"
      title="Manajemen Member"
      subtitle="Tambah, edit, reset password, aktifkan/nonaktifkan, dan hapus akun member"
      headerAction={
        <button
          type="button"
          onClick={() => {
            setShowCreate((s) => !s);
            setEditingMember(null);
            setError(null);
          }}
          className="sd-action inline-flex min-h-10 items-center gap-2 rounded-md bg-sd-accent px-4 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Member</span>
        </button>
      }
    >
      <div className="mb-6 max-w-md relative">
        <label htmlFor="admin-member-search" className="sr-only">
          Cari member
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sd-subtle"
          aria-hidden="true"
        />
        <input
          id="admin-member-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, atau role..."
          className="w-full rounded-md border border-sd-control bg-sd-surface py-2.5 pl-9 pr-3.5 text-sm text-sd-ink placeholder-sd-subtle"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-sd-danger-border bg-sd-danger-bg p-3.5 text-xs text-sd-danger-ink"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-md border border-sd-success-border bg-sd-success-bg p-3.5 text-xs text-sd-success-ink"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mb-8 rounded-xl border border-sd-control bg-sd-surface p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-sd-line pb-3.5">
            <h2 className="font-display text-base font-bold text-sd-ink">
              Tambah Akun Member Baru
            </h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              aria-label="Tutup form tambah member"
              className="flex h-8 w-8 items-center justify-center rounded-md text-sd-muted hover:bg-sd-surface-hover hover:text-sd-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-member-name"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Nama Lengkap *
              </label>
              <input
                id="new-member-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama lengkap member"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>

            <div>
              <label
                htmlFor="new-member-email"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Username atau Email *
              </label>
              <input
                id="new-member-email"
                type="text"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Contoh: budi01 atau email@example.com"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
              <p className="mt-1 text-[11px] text-sd-subtle">
                Member cukup pakai username (tanpa @email), misal <code>member01</code>.
              </p>
            </div>

            <div>
              <label
                htmlFor="new-member-password"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Password Awal * (minimal 6 karakter)
              </label>
              <input
                id="new-member-password"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="new-member-role"
                  className="mb-1.5 block text-xs font-semibold text-sd-ink"
                >
                  Role
                </label>
                <select
                  id="new-member-role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full rounded-md border border-sd-control bg-sd-bg px-3 py-2 text-sm text-sd-ink"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="new-member-status"
                  className="mb-1.5 block text-xs font-semibold text-sd-ink"
                >
                  Status
                </label>
                <select
                  id="new-member-status"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as UserStatus)}
                  className="w-full rounded-md border border-sd-control bg-sd-bg px-3 py-2 text-sm text-sd-ink"
                >
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-sd-line pt-4">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-md border border-sd-control bg-sd-bg px-4 py-2 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="sd-action rounded-md bg-sd-accent px-5 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-50"
            >
              {saving ? 'Membuat Akun...' : 'Buat Akun Member'}
            </button>
          </div>
        </form>
      )}

      {editingMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-member-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <form
            onSubmit={handleEditSave}
            className="w-full max-w-md rounded-xl border border-sd-control bg-sd-surface p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-sd-line pb-3">
              <h2 id="edit-member-title" className="font-display text-base font-bold text-sd-ink">
                Edit Member
              </h2>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                aria-label="Tutup dialog edit"
                className="flex h-8 w-8 items-center justify-center rounded-md text-sd-muted hover:text-sd-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <p className="text-xs text-sd-subtle">Username / Email Akun</p>
              <p className="mt-0.5 text-sm font-semibold text-sd-ink">
                {formatIdentity(editingMember.email)}
              </p>
            </div>

            <div>
              <label
                htmlFor="edit-member-name"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Nama Lengkap
              </label>
              <input
                id="edit-member-name"
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="edit-member-role"
                  className="mb-1.5 block text-xs font-semibold text-sd-ink"
                >
                  Role
                </label>
                <select
                  id="edit-member-role"
                  value={editRole}
                  disabled={editingMember.uid === currentAdmin?.uid}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="w-full rounded-md border border-sd-control bg-sd-bg px-3 py-2 text-sm text-sd-ink disabled:opacity-50"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="edit-member-status"
                  className="mb-1.5 block text-xs font-semibold text-sd-ink"
                >
                  Status
                </label>
                <select
                  id="edit-member-status"
                  value={editStatus}
                  disabled={editingMember.uid === currentAdmin?.uid}
                  onChange={(e) => setEditStatus(e.target.value as UserStatus)}
                  className="w-full rounded-md border border-sd-control bg-sd-bg px-3 py-2 text-sm text-sd-ink disabled:opacity-50"
                >
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-sd-line pt-4">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="rounded-md border border-sd-control bg-sd-bg px-4 py-2 text-xs font-semibold text-sd-ink"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="sd-action rounded-md bg-sd-accent px-5 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-sd-line bg-sd-surface">
        {loading ? (
          <div className="p-8 text-center text-sm text-sd-muted">Memuat data member...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto h-9 w-9 text-sd-subtle" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-sd-ink">
              Tidak ada akun member yang cocok
            </p>
            <p className="mt-1 text-xs text-sd-muted">
              Ubah kata kunci pencarian atau tambahkan akun member baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sd-line bg-sd-bg font-mono text-xs text-sd-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">MEMBER</th>
                  <th className="px-4 py-3 font-medium">ROLE</th>
                  <th className="px-4 py-3 font-medium">STATUS</th>
                  <th className="px-4 py-3 text-right font-medium">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sd-line">
                {filtered.map((m) => {
                  const isSelf = m.uid === currentAdmin?.uid;
                  return (
                    <tr key={m.uid} className="hover:bg-sd-surface-hover/50">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-sd-ink">
                          {m.displayName}{' '}
                          {isSelf && (
                            <span className="ml-1 font-mono text-[11px] text-sd-accent">
                              (Anda)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-sd-muted">{formatIdentity(m.email)}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-medium uppercase border ${
                            m.role === 'admin'
                              ? 'bg-sd-bg text-sd-accent border-sd-accent'
                              : 'bg-sd-bg text-sd-muted border-sd-control'
                          }`}
                        >
                          {m.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded px-2.5 py-0.5 text-xs font-semibold border ${
                            m.status === 'active'
                              ? 'bg-sd-success-bg text-sd-success-ink border-sd-success-border'
                              : 'bg-sd-danger-bg text-sd-danger-ink border-sd-danger-border'
                          }`}
                        >
                          {m.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(m)}
                            aria-label={`Edit member ${m.displayName}`}
                            title="Edit Member"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-accent hover:text-sd-accent"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={isUsernameAccount(m.email)}
                            onClick={() => handleResetPassword(m)}
                            aria-label={`Kirim reset password ke ${formatIdentity(m.email)}`}
                            title={
                              isUsernameAccount(m.email)
                                ? 'Reset password lewat email hanya untuk akun yang memakai alamat email asli'
                                : 'Kirim Reset Password'
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-accent hover:text-sd-accent disabled:opacity-35"
                          >
                            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleStatus(m)}
                            aria-label={
                              m.status === 'active'
                                ? `Nonaktifkan akun ${m.displayName}`
                                : `Aktifkan akun ${m.displayName}`
                            }
                            title={m.status === 'active' ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-accent hover:text-sd-accent disabled:opacity-35"
                          >
                            <Power className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleDelete(m)}
                            aria-label={`Hapus akun ${m.displayName}`}
                            title="Hapus Akun"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-danger-border hover:text-sd-danger-border disabled:opacity-35"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
