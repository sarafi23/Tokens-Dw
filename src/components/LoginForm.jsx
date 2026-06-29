import { useState } from 'react';
import axios from 'axios';

function calcularFortaleza(pass) {
  let puntos = 0;
  if (pass.length >= 8) puntos++;
  if (pass.length >= 12) puntos++;
  if (/[A-Z]/.test(pass)) puntos++;
  if (/[a-z]/.test(pass)) puntos++;
  if (/[0-9]/.test(pass)) puntos++;
  if (/[^A-Za-z0-9]/.test(pass)) puntos++;
  if (puntos <= 2) return { nivel: 'Débil', color: '#d32f2f', pct: 33 };
  if (puntos <= 4) return { nivel: 'Media', color: '#f57c00', pct: 66 };
  return { nivel: 'Fuerte', color: '#388e3c', pct: 100 };
}

export default function LoginForm({ onLogin }) {
  const [modo, setModo] = useState('login');

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [terminos, setTerminos] = useState(false);

  const [showPass, setShowPass] = useState(false);
  const [showPass2, setShowPass2] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});

  const toggleModo = () => {
    setModo(prev => (prev === 'login' ? 'register' : 'login'));
    setError('');
    setSuccess('');
    setFieldErrors({});
  };

  const validar = () => {
    const errs = {};
    if (modo === 'register') {
      if (!nombre.trim()) errs.nombre = 'El nombre es obligatorio';
      else if (nombre.trim().length < 2) errs.nombre = 'Mínimo 2 caracteres';

      if (!email.trim()) errs.email = 'El email es obligatorio';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Email inválido';

      if (!user.trim()) errs.user = 'El usuario es obligatorio';
      else if (user.trim().length < 3) errs.user = 'Mínimo 3 caracteres';

      if (!pass) errs.pass = 'La contraseña es obligatoria';
      else if (pass.length < 8) errs.pass = 'Mínimo 8 caracteres';
      else if (!/[A-Z]/.test(pass)) errs.pass = 'Debe tener una mayúscula';
      else if (!/[0-9]/.test(pass)) errs.pass = 'Debe tener un número';

      if (pass !== pass2) errs.pass2 = 'Las contraseñas no coinciden';

      if (!terminos) errs.terminos = 'Debes aceptar los términos';
    } else {
      if (!user.trim()) errs.user = 'Ingresa tu usuario o email';
      if (!pass) errs.pass = 'Ingresa tu contraseña';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const endpoint = modo === 'login' ? '/api/login' : '/api/register';
      const body = modo === 'login'
        ? { user, pass }
        : { nombre: nombre.trim(), email: email.trim(), user: user.trim(), pass };

      const { data } = await axios.post(endpoint, body);

      console.log('=== TOKEN JWT RECIBIDO ===');
      console.log(data.token);
      console.log('===========================');

      localStorage.setItem('token', data.token);

      setSuccess(
        modo === 'login'
          ? `Bienvenido, ${data.usuario.nombre}`
          : 'Cuenta creada correctamente'
      );

      setTimeout(() => onLogin(), 800);
    } catch (err) {
      setError(err.response?.data?.error || 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const fortaleza = pass ? calcularFortaleza(pass) : null;

  const FieldError = ({ name }) =>
    fieldErrors[name] ? <div className="field-error">{fieldErrors[name]}</div> : null;

  return (
    <div className="auth-card">
      <div className="auth-logo">
        {modo === 'login' ? '🔐' : '✨'}
      </div>

      <h1 className="auth-title">
        {modo === 'login' ? 'Bienvenido de nuevo' : 'Crear cuenta'}
      </h1>
      <p className="auth-subtitle">
        {modo === 'login'
          ? 'Ingresa tus credenciales para continuar'
          : 'Regístrate para empezar'}
      </p>

      {error && <div className="msg msg-error">{error}</div>}
      {success && (
        <div className="msg msg-success">
          <div className="success-check">
            <div className="success-check-circle">
              <svg viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span>{success}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {modo === 'register' && (
          <>
            <div className="input-group">
              <label htmlFor="nombre">Nombre completo</label>
              <div className={`input-wrapper${fieldErrors.nombre ? ' input-error' : ''}`}>
                <input
                  id="nombre"
                  type="text"
                  placeholder="Ej. Juan Pérez"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  disabled={loading}
                  autoFocus
                />
              </div>
              <FieldError name="nombre" />
            </div>

            <div className="input-group">
              <label htmlFor="email">Correo electrónico</label>
              <div className={`input-wrapper${fieldErrors.email ? ' input-error' : ''}`}>
                <input
                  id="email"
                  type="email"
                  placeholder="ejemplo@correo.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <FieldError name="email" />
            </div>
          </>
        )}

        <div className="input-group">
          <label htmlFor="user">
            {modo === 'login' ? 'Usuario o correo' : 'Nombre de usuario'}
          </label>
          <div className={`input-wrapper${fieldErrors.user ? ' input-error' : ''}`}>
            <input
              id="user"
              type="text"
              placeholder={modo === 'login' ? 'usuario@email.com' : 'Ej. juanperez'}
              value={user}
              onChange={e => setUser(e.target.value)}
              disabled={loading}
              autoFocus={modo === 'login'}
            />
          </div>
          <FieldError name="user" />
        </div>

        <div className="input-group">
          <label htmlFor="pass">Contraseña</label>
          <div className={`input-wrapper${fieldErrors.pass ? ' input-error' : ''}`}>
            <input
              id="pass"
              type={showPass ? 'text' : 'password'}
              placeholder={modo === 'login' ? '••••••••' : 'Mín. 8 caracteres, 1 mayúscula, 1 número'}
              value={pass}
              onChange={e => setPass(e.target.value)}
              disabled={loading}
            />
            <button
              type="button"
              className="pass-toggle"
              onClick={() => setShowPass(s => !s)}
              tabIndex={-1}
            >
              {showPass ? '🙈' : '👁️'}
            </button>
          </div>
          <FieldError name="pass" />

          {modo === 'register' && fortaleza && (
            <div className="pass-strength">
              <div
                className="pass-strength-bar"
                style={{ width: `${fortaleza.pct}%`, background: fortaleza.color }}
              />
              <span className={`pass-strength-label ${fortaleza.nivel === 'Débil' ? 'weak' : fortaleza.nivel === 'Media' ? 'medium' : 'strong'}`}>
                Fortaleza: {fortaleza.nivel}
              </span>
            </div>
          )}
        </div>

        {modo === 'register' && (
          <div className="input-group">
            <label htmlFor="pass2">Confirmar contraseña</label>
            <div className={`input-wrapper${fieldErrors.pass2 ? ' input-error' : ''}`}>
              <input
                id="pass2"
                type={showPass2 ? 'text' : 'password'}
                placeholder="Repite la contraseña"
                value={pass2}
                onChange={e => setPass2(e.target.value)}
                disabled={loading}
              />
              <button
                type="button"
                className="pass-toggle"
                onClick={() => setShowPass2(s => !s)}
                tabIndex={-1}
              >
                {showPass2 ? '🙈' : '👁️'}
              </button>
            </div>
            <FieldError name="pass2" />
          </div>
        )}

        {modo === 'register' && (
          <div className="checkbox-group">
            <input
              type="checkbox"
              id="terminos"
              checked={terminos}
              onChange={e => setTerminos(e.target.checked)}
              disabled={loading}
            />
            <label htmlFor="terminos">
              Acepto los{' '}
              <a href="#" onClick={e => e.preventDefault()}>
                Términos y Condiciones
              </a>{' '}
              y la{' '}
              <a href="#" onClick={e => e.preventDefault()}>
                Política de Privacidad
              </a>
            </label>
          </div>
        )}
        {fieldErrors.terminos && <div className="field-error" style={{ marginTop: -12, marginBottom: 4 }}>{fieldErrors.terminos}</div>}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" />
              {modo === 'login' ? 'Entrando...' : 'Creando cuenta...'}
            </>
          ) : modo === 'login' ? (
            'Iniciar sesión'
          ) : (
            'Crear cuenta'
          )}
        </button>
      </form>

      <div className="divider">O</div>

      <button type="button" className="btn-toggle" onClick={toggleModo}>
        {modo === 'login'
          ? '¿No tienes cuenta? Regístrate'
          : '¿Ya tienes cuenta? Inicia sesión'}
      </button>
    </div>
  );
}
