import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <nav>
      <span className="brand">MediSlot</span>
      {!token && <Link to="/">Login</Link>}
      {token && role === 'patient' && <><Link to="/book">Book</Link><Link to="/my-appointments">My Appointments</Link></>}
      {token && role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
      {token && <button onClick={() => { logout(); nav('/'); }}>Logout ({user?.name})</button>}
    </nav>
  );
}
