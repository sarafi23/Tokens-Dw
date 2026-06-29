import { useState, useEffect } from 'react';
import api from '../services/axios';

export default function Profile({ onLogout }) {
  const [perfil, setPerfil] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/perfil')
      .then(res => setPerfil(res.data))
      .catch(err => setError(err.response?.data?.error || 'Error al cargar perfil'));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    onLogout();
  };

  return (
    <div className="auth-card">
      <div className="auth-logo">👤</div>
      <h1 className="auth-title">Perfil</h1>
      <p className="auth-subtitle">Información protegida por JWT</p>

      {error && <div className="msg msg-error">{error}</div>}

      {perfil && (
        <div style={{ margin: '20px 0' }}>
          <Fila label="Nombre" valor={perfil.nombre} />
          <Fila label="Email" valor={perfil.email} />
          <Fila label="Usuario" valor={perfil.user} />
          <Fila label="ID" valor={perfil._id} />
          <Fila label="Miembro desde" valor={new Date(perfil.createdAt).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })} />
        </div>
      )}

      <div className="divider" />

      <button className="btn-primary" onClick={handleLogout}>
        Cerrar sesión
      </button>
    </div>
  );
}

function Fila({ label, valor }) {
  return (
    <div style={estiloFila}>
      <span style={estiloLabel}>{label}</span>
      <span style={estiloValor}>{valor}</span>
    </div>
  );
}

const estiloFila = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '12px 0',
  borderBottom: '1px solid #f0f0f0',
};

const estiloLabel = {
  fontWeight: 600,
  color: '#666',
  fontSize: 14,
};

const estiloValor = {
  color: '#1a1a2e',
  fontSize: 14,
  textAlign: 'right',
  maxWidth: '60%',
  wordBreak: 'break-all',
};
