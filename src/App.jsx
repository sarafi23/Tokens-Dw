import { useState } from 'react';
import LoginForm from './components/LoginForm';
import Album from './components/Album';

function App() {
  const [logueado, setLogueado] = useState(!!localStorage.getItem('token'));

  if (!logueado) {
    return <LoginForm onLogin={() => setLogueado(true)} />;
  }

  return <Album onLogout={() => setLogueado(false)} />;
}

export default App;
