const STATUS_COLORS = {
  booked: '#2980b9', 'checked-in': '#16a085', 'in-consultation': '#e67e22',
  completed: '#27ae60', cancelled: '#7f8c8d'
};
const formatDate = (d) => {
  const x = new Date(d);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(x.getUTCDate())}/${p(x.getUTCMonth() + 1)}/${x.getUTCFullYear()}`;
};

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <div className="card">
      <div className="row">
        <strong>{appointmentNo}</strong>
        <span>
          <span className="pill" style={{ background: STATUS_COLORS[status] }}>{status}</span>
          {visitType === 'video' && <span className="tag">VIDEO</span>}
        </span>
      </div>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)} at {timeSlot}</p>
      <p>Visit: {visitType} | Fee: ₹{fee}</p>
      {status === 'booked' && <button className="cancel" onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </div>
  );
}
