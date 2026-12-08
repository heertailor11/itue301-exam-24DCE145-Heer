import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';

const formatDate = (date) => {
  const value = new Date(date);
  return `${String(value.getUTCDate()).padStart(2, '0')}/${String(value.getUTCMonth() + 1).padStart(2, '0')}/${value.getUTCFullYear()}`;
};

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    const loadAppointments = async () => {
      try {
        const response = await fetch(`${API}/appointments/doctor`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
        if (!Array.isArray(data.appointments)) throw new Error('Invalid appointments response');
        setAppointments(data.appointments);
      } catch (err) {
        setError(err.message || 'Unable to load appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();
  }, [token]);

  if (loading) return <p className="page">Loading appointments…</p>;

  const updateStatus = async (appointment) => {
    setUpdatingId(appointment._id);
    setError('');
    try {
      const response = await fetch(`${API}/appointments/${appointment._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus(appointment.status) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
      setAppointments((list) => list.map((item) => item._id === data.appointment._id ? data.appointment : item));
    } catch (err) {
      setError(err.message || 'Unable to update appointment. Please try again.');
    } finally {
      setUpdatingId('');
    }
  };

  const nextStatus = (status) => ({
    booked: 'checked-in',
    'checked-in': 'in-consultation',
    'in-consultation': 'completed'
  }[status]);

  return (
    <div className="page">
      <h2>Doctor Panel</h2>
      {error && <p className="err">{error}</p>}
      {!error && appointments.length === 0 && <p>No appointments found.</p>}
      {appointments.map((appointment) => (
        <div className="card" key={appointment._id}>
          <div className="row">
            <strong>{appointment.appointmentNo}</strong>
            <span className="pill">{appointment.status}</span>
          </div>
          <p>Patient: {appointment.patientId?.name || 'Unknown patient'}</p>
          {appointment.patientId?.email && <p>Email: {appointment.patientId.email}</p>}
          <p>Doctor: {appointment.doctorId?.name || 'Unknown doctor'} ({appointment.doctorId?.specialization || 'No specialization'})</p>
          <p>Date: {formatDate(appointment.date)} at {appointment.timeSlot}</p>
          <p>Visit: {appointment.visitType} | Fee: ₹{appointment.fee}</p>
          {nextStatus(appointment.status) && (
            <button
              className="status"
              disabled={updatingId === appointment._id}
              onClick={() => updateStatus(appointment)}
            >
              {updatingId === appointment._id ? 'Updating…' : `Move to ${nextStatus(appointment.status)}`}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
