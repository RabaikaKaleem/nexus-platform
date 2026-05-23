import { useEffect, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import api from '../lib/api.js';

const stripePromise = import.meta.env.VITE_STRIPE_PK
  ? loadStripe(import.meta.env.VITE_STRIPE_PK)
  : null;

export default function PaymentsPage() {
  const [tx, setTx] = useState([]);
  const [amount, setAmount] = useState(50);
  const [clientSecret, setClientSecret] = useState(null);

  const refresh = () =>
    api.get('/api/payments/history').then((r) => setTx(r.data.transactions));

  useEffect(() => { refresh(); }, []);

  const startPayment = async () => {
    try {
      const { data } = await api.post('/api/payments/intent', {
        amountCents: Math.round(Number(amount) * 100),
        kind: 'deposit',
        description: 'Nexus deposit',
      });
      setClientSecret(data.clientSecret);
    } catch (e) {
      alert(e.response?.data?.error || 'Could not start payment');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Payments</h1>
        <p className="text-slate-500 mt-1">Sandbox payments via Stripe.</p>
      </div>

      <div className="card p-5">
        <h2>Make a deposit</h2>
        <div className="mt-3 flex items-end gap-3">
          <div className="flex-1 max-w-xs">
            <label className="label">Amount (USD)</label>
            <input
              className="input"
              type="number"
              min={1}
              step={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <button className="btn-primary" onClick={startPayment} disabled={!stripePromise}>
            {stripePromise ? 'Continue' : 'Set VITE_STRIPE_PK to enable'}
          </button>
        </div>
        {clientSecret && stripePromise && (
          <div className="mt-5 border-t border-slate-100 pt-5">
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm onDone={() => { setClientSecret(null); refresh(); }} />
            </Elements>
          </div>
        )}
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2>Transaction history</h2>
        </div>
        {tx.length === 0 ? (
          <div className="p-10 text-center text-slate-500">No transactions yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Kind</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Description</th>
              </tr>
            </thead>
            <tbody>
              {tx.map((t) => (
                <tr key={t._id} className="border-b border-slate-50 last:border-0">
                  <td className="px-5 py-3">{new Date(t.createdAt).toLocaleString()}</td>
                  <td className="px-5 py-3 capitalize">{t.kind}</td>
                  <td className="px-5 py-3">${(t.amountCents / 100).toFixed(2)} {t.currency}</td>
                  <td className="px-5 py-3"><StatusPill status={t.status} /></td>
                  <td className="px-5 py-3 text-slate-500">{t.description || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function CheckoutForm({ onDone }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setMsg('');
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });
    if (error) {
      setMsg(error.message);
      setBusy(false);
      return;
    }
    if (paymentIntent?.status === 'succeeded') {
      try {
        await api.post('/api/payments/confirm', { paymentIntentId: paymentIntent.id });
      } catch {}
      onDone();
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <PaymentElement />
      {msg && <div className="text-sm text-red-600">{msg}</div>}
      <button className="btn-primary" disabled={busy || !stripe}>{busy ? 'Processing…' : 'Pay'}</button>
    </form>
  );
}

function StatusPill({ status }) {
  const cls = {
    pending: 'bg-amber-100 text-amber-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-700',
    refunded: 'bg-slate-100 text-slate-700',
  }[status];
  return <span className={`badge ${cls}`}>{status}</span>;
}
