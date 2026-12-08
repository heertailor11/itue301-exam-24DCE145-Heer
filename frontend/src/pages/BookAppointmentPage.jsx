import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
const SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [msg, setMsg] = useState({ text: '', ok: false });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    fetch(`${API}/doctors`).then(async (r) => {
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || `Request failed (${r.status})`);
      if (!Array.isArray(d.doctors)) throw new Error('Invalid doctor list response');
      setDoctors(d.doctors.filter(x => x.isAvailable));
    }).catch((err) => setMsg({ text: `Could not load doctors: ${err.message}`, ok: false }))
      .finally(() => setLoading(false));
  }, []);

  // derived during render, NOT stored in state
  const doctor = doctors.find(d => d._id === doctorId);
  const fee = doctor ? (visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee) : 0;

  const submit = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: false }); setSubmitting(true);
    try {
      const r = await fetch(`${API}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message);
      setMsg({ text: `Booked! Appointment No: ${d.appointment.appointmentNo}`, ok: true });
    } catch (err) { setMsg({ text: err.message, ok: false }); }
    finally { setSubmitting(false); }
  };

  if (loading) return <p className="page">Loading doctors…</p>;
  return (
    <div className="page">
      <h2>Book Appointment</h2>
      <form onSubmit={submit}>
        <select value={doctorId} onChange={e => setDoctorId(e.target.value)} required>
          <option value="">Select doctor</option>
          {doctors.map(d => <option key={d._id} value={d._id}>{d.name} - {d.specialization} (₹{d.consultationFee})</option>)}
        </select>
        <input type="date" value={date} min={minDate} onChange={e => setDate(e.target.value)} required />
        <select value={timeSlot} onChange={e => setTimeSlot(e.target.value)}>{SLOTS.map(s => <option key={s}>{s}</option>)}</select>
        <select value={visitType} onChange={e => setVisitType(e.target.value)}>
          <option value="in-person">in-person</option><option value="video">video</option>
        </select>
        <strong>Payable fee: ₹{fee}</strong>
        <button className="primary" disabled={submitting}>{submitting ? 'Booking…' : 'Book'}</button>
        {msg.text && <p className={msg.ok ? 'ok' : 'err'}>{msg.text}</p>}
      </form>
    </div>
  );
}
