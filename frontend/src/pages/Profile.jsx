import { useState } from 'react';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' }); setBusy(true);
    try {
      const payload = { ...form };
      if (pw.newPassword) Object.assign(payload, pw);
      await updateProfile(payload);
      setPw({ currentPassword: '', newPassword: '' });
      setMsg({ type: 'ok', text: 'Profile updated successfully' });
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally { setBusy(false); }
  };

  return (
    <div className="container-page max-w-2xl py-10">
      <h1 className="text-3xl font-bold text-slate-900">My profile</h1>
      <p className="mt-1 text-sm text-slate-500">Member since {new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })} · {user.role}</p>

      <form onSubmit={save} className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        {msg.type === 'err' && <ErrorMessage message={msg.text} />}
        {msg.type === 'ok' && <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{msg.text}</div>}

        <div className="grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="p-name" className="label">Full name</label>
            <input id="p-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label htmlFor="p-phone" className="label">Phone</label>
            <input id="p-phone" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" /></div>
        </div>
        <div><label htmlFor="p-email" className="label">Email</label>
          <input id="p-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>

        <fieldset className="border-t border-slate-200 pt-5">
          <legend className="text-sm font-semibold text-slate-900">Change password <span className="font-normal text-slate-400">(optional)</span></legend>
          <div className="mt-3 grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="cur" className="label">Current password</label>
              <input id="cur" type="password" autoComplete="current-password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
            <div><label htmlFor="new" className="label">New password</label>
              <input id="new" type="password" autoComplete="new-password" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
          </div>
        </fieldset>

        <button disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
    </div>
  );
}
