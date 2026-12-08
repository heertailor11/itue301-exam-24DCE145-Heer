import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import API from '../api';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const nav = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${API}/appointments/my`, { headers: { Authorization: `Bearer ${token}` } });
        if (r.status === 401) { logout(); nav('/'); return; }
        if (!r.ok) throw new Error();
        const d = await r.json();
        setAppointments(d.appointments);
      } catch { setError('Unable to load your appointments. Please try again.'); }
      finally { setLoading(false); }
    })();
  }, [logout, nav, token]);

  const handleCancel = async (appointmentNo) => {
    const appt = appointments.find(a => a.appointmentNo === appointmentNo);
    try {
      const r = await fetch(`${API}/appointments/${appt._id}/cancel`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } });
      if (r.status === 401) { logout(); nav('/'); return; }
      const d = await r.json();
      if (!r.ok) throw new Error(d.message);
      setAppointments(list => list.map(a => a._id === d.appointment._id ? d.appointment : a));
    } catch (e) { alert(e.message); }
  };

  const shown = appointments.filter(a => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type));

  if (loading) return <p className="page">Loading your appointments…</p>;
  if (error) return <p className="page err">{error}</p>;
  return (
    <div className="page">
      <h2>My Appointments</h2>
      <div className="filters">
        <select value={status} onChange={e => setStatus(e.target.value)}>
          {['All','booked','checked-in','in-consultation','completed','cancelled'].map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={type} onChange={e => setType(e.target.value)}>
          {['All','in-person','video'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      {shown.length === 0 && <p>No appointments found.</p>}
      {shown.map(a => (
        <AppointmentCard key={a._id} appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name}
          date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={handleCancel} />
      ))}
    </div>
  );
}
