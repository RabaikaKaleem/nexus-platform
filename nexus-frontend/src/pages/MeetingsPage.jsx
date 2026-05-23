import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Plus, X } from 'lucide-react';
import api from '../lib/api.js';

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState([]);
  const [open, setOpen] = useState(false);
  const [conflicts, setConflicts] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    startsAt: '',
    endsAt: '',
    attendeeEmail: '',
  });

  const refresh = () =>
    api.get('/api/meetings').then((r) => setMeetings(r.data.meetings));

  useEffect(() => { refresh(); }, []);

  const events = meetings.map((m) => ({
    id: m._id,
    title: m.title,
    start: m.startsAt,
    end: m.endsAt,
    backgroundColor:
      m.status === 'cancelled' ? '#cbd5e1' :
      m.status === 'accepted' ? '#16a34a' :
      m.status === 'rejected' ? '#dc2626' : '#3a62ff',
    extendedProps: { roomId: m.roomId, status: m.status, meeting: m },
  }));

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setConflicts([]);
    try {
      // Resolve attendee email -> userId via search
      let attendees = [];
      if (form.attendeeEmail) {
        const search = await api.get('/api/profiles/search', { params: { q: form.attendeeEmail } });
        const found = search.data.profiles.find((p) => p.user.email === form.attendeeEmail);
        if (found) attendees = [found.user._id];
      }
      await api.post('/api/meetings', {
        title: form.title,
        description: form.description,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
        attendees,
      });
      setOpen(false);
      setForm({ title: '', description: '', startsAt: '', endsAt: '', attendeeEmail: '' });
      refresh();
    } catch (err) {
      if (err.response?.status === 409) setConflicts(err.response.data.details || []);
      else alert(err.response?.data?.error || 'Could not schedule');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Meetings</h1>
          <p className="text-slate-500 mt-1">Schedule, accept, and join calls.</p>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> New meeting
        </button>
      </div>

      <div className="card p-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
          events={events}
          height={620}
          nowIndicator
          eventClick={(info) => {
            const m = info.event.extendedProps.meeting;
            const url = `/meetings/${m._id}/room`;
            window.location.href = url;
          }}
        />
      </div>

      <UpcomingList meetings={meetings} onChange={refresh} />

      {open && (
        <Modal onClose={() => setOpen(false)} title="Schedule a meeting">
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label className="label">Title</label>
              <input className="input" required value={form.title} onChange={setField('title')} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input" value={form.description} onChange={setField('description')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Starts at</label>
                <input className="input" type="datetime-local" required value={form.startsAt} onChange={setField('startsAt')} />
              </div>
              <div>
                <label className="label">Ends at</label>
                <input className="input" type="datetime-local" required value={form.endsAt} onChange={setField('endsAt')} />
              </div>
            </div>
            <div>
              <label className="label">Attendee email (optional)</label>
              <input className="input" type="email" value={form.attendeeEmail} onChange={setField('attendeeEmail')} />
            </div>
            {conflicts.length > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm">
                <strong className="text-red-700">Time conflict</strong>
                <ul className="mt-1 list-disc ml-5 text-red-700">
                  {conflicts.map((c) => (
                    <li key={c._id}>{c.title} — {new Date(c.startsAt).toLocaleString()}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn-primary">Schedule</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function UpcomingList({ meetings, onChange }) {
  const upcoming = meetings.filter((m) => new Date(m.endsAt) > new Date()).slice(0, 8);
  if (upcoming.length === 0) return null;

  const respond = (id, decision) =>
    api.post(`/api/meetings/${id}/respond`, { decision }).then(onChange);

  return (
    <div className="card p-4">
      <h2 className="mb-3">Upcoming</h2>
      <div className="space-y-2">
        {upcoming.map((m) => (
          <div key={m._id} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-3">
            <div>
              <div className="font-medium">{m.title}</div>
              <div className="text-xs text-slate-500">
                {new Date(m.startsAt).toLocaleString()} • status: <span className="capitalize">{m.status}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => respond(m._id, 'accepted')} className="btn-secondary">Accept</button>
              <button onClick={() => respond(m._id, 'rejected')} className="btn-secondary">Reject</button>
              <Link to={`/meetings/${m._id}/room`} className="btn-primary">Join</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2>{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
