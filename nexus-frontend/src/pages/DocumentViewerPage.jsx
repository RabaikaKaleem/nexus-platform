import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import SignatureCanvas from 'react-signature-canvas';
import api from '../lib/api.js';

export default function DocumentViewerPage() {
  const { id } = useParams();
  const [doc, setDoc] = useState(null);
  const sigRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/api/documents/${id}`).then((r) => setDoc(r.data.document));
  useEffect(() => { load(); }, [id]);

  const sign = async () => {
    if (!sigRef.current || sigRef.current.isEmpty()) return alert('Please draw your signature first');
    setBusy(true);
    try {
      const dataUri = sigRef.current.toDataURL('image/png');
      await api.post(`/api/documents/${id}/sign`, { signatureUrl: dataUri });
      sigRef.current.clear();
      load();
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to sign');
    } finally {
      setBusy(false);
    }
  };

  if (!doc) return null;

  return (
    <div className="space-y-6">
      <Link to="/documents" className="text-sm text-brand-600">← Back to documents</Link>
      <div className="flex items-start justify-between">
        <div>
          <h1>{doc.name}</h1>
          <p className="text-slate-500 mt-1">
            Uploaded by {doc.uploadedBy?.fullName} on {new Date(doc.createdAt).toLocaleDateString()}
          </p>
        </div>
        <span className="badge bg-slate-100 capitalize">{doc.status.replace('-', ' ')}</span>
      </div>

      <div className="card p-4">
        {doc.mimeType?.startsWith('image/') ? (
          <img src={doc.storage.url} alt={doc.name} className="max-h-[600px] mx-auto" />
        ) : doc.mimeType === 'application/pdf' ? (
          <iframe src={doc.storage.url} title={doc.name} className="w-full h-[700px] border-0 rounded-lg" />
        ) : (
          <a href={doc.storage.url} target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">
            Download / open file
          </a>
        )}
      </div>

      <div className="card p-5">
        <h2>Sign this document</h2>
        <p className="text-sm text-slate-500 mt-1 mb-3">Draw your signature below and click Sign.</p>
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <SignatureCanvas
            ref={sigRef}
            penColor="#0f172a"
            canvasProps={{ width: 600, height: 180, className: 'bg-white w-full' }}
          />
        </div>
        <div className="flex gap-2 mt-3">
          <button className="btn-secondary" onClick={() => sigRef.current?.clear()}>Clear</button>
          <button className="btn-primary" onClick={sign} disabled={busy}>
            {busy ? 'Signing…' : 'Sign document'}
          </button>
        </div>
      </div>

      {doc.signatures?.length > 0 && (
        <div className="card p-5">
          <h2>Signatures</h2>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
            {doc.signatures.map((s, i) => (
              <div key={i} className="border border-slate-100 rounded-lg p-3 flex items-center gap-3">
                <img src={s.signatureUrl} alt="signature" className="h-16" />
                <div>
                  <div className="font-medium text-sm">{s.user?.fullName || 'Unknown'}</div>
                  <div className="text-xs text-slate-500">{new Date(s.signedAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
