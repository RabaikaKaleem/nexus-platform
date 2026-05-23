import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, FileText } from 'lucide-react';
import api from '../lib/api.js';

export default function DocumentsPage() {
  const [docs, setDocs] = useState([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const refresh = () =>
    api.get('/api/documents').then((r) => setDocs(r.data.documents));

  useEffect(() => { refresh(); }, []);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      await api.post('/api/documents', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      refresh();
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Document chamber</h1>
          <p className="text-slate-500 mt-1">Upload, share, and sign documents.</p>
        </div>
        <label className="btn-primary cursor-pointer">
          <Upload size={16} /> {busy ? 'Uploading…' : 'Upload'}
          <input ref={fileRef} type="file" className="hidden" onChange={upload} disabled={busy} />
        </label>
      </div>

      <div className="card divide-y divide-slate-100">
        {docs.length === 0 && (
          <div className="p-10 text-center text-slate-500">
            <FileText size={36} className="mx-auto mb-2 text-slate-300" />
            No documents yet. Upload your first one.
          </div>
        )}
        {docs.map((d) => (
          <Link to={`/documents/${d._id}`} key={d._id} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50">
            <div className="flex items-center gap-3 min-w-0">
              <FileText size={18} className="text-brand-600 shrink-0" />
              <div className="min-w-0">
                <div className="font-medium truncate">{d.name}</div>
                <div className="text-xs text-slate-500 truncate">
                  {d.uploadedBy?.fullName} • {new Date(d.createdAt).toLocaleDateString()} • {(d.sizeBytes / 1024).toFixed(0)} KB
                </div>
              </div>
            </div>
            <StatusBadge status={d.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const cls = {
    'draft': 'bg-slate-100 text-slate-700',
    'pending-signature': 'bg-amber-100 text-amber-800',
    'signed': 'bg-green-100 text-green-800',
    'archived': 'bg-slate-100 text-slate-500',
  }[status] || 'bg-slate-100 text-slate-700';
  return <span className={`badge ${cls} capitalize`}>{status.replace('-', ' ')}</span>;
}
