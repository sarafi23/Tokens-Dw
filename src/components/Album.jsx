const FOTOS = [
  { id: 1,  src: 'https://picsum.photos/id/1015/400/300', title: 'Montañas' },
  { id: 2,  src: 'https://picsum.photos/id/1018/400/300', title: 'Atardecer' },
  { id: 3,  src: 'https://picsum.photos/id/1016/400/300', title: 'Bosque' },
  { id: 4,  src: 'https://picsum.photos/id/1019/400/300', title: 'Mar' },
  { id: 5,  src: 'https://picsum.photos/id/1020/400/300', title: 'Perro' },
  { id: 6,  src: 'https://picsum.photos/id/1024/400/300', title: 'Aves' },
  { id: 7,  src: 'https://picsum.photos/id/1027/400/300', title: 'Ciudad' },
  { id: 8,  src: 'https://picsum.photos/id/1035/400/300', title: 'Naturaleza' },
  { id: 9,  src: 'https://picsum.photos/id/1039/400/300', title: 'Atardecer' },
  { id: 10, src: 'https://picsum.photos/id/1040/400/300', title: 'Palmeras' },
  { id: 11, src: 'https://picsum.photos/id/1044/400/300', title: 'Lago' },
  { id: 12, src: 'https://picsum.photos/id/1060/400/300', title: 'Flores' },
];

export default function Album({ onLogout }) {
  const handleLogout = () => {
    localStorage.removeItem('token');
    onLogout();
  };

  return (
    <div className="album">
      <header className="album-header">
        <div className="album-header-left">
          <span className="album-logo">🖼️</span>
          <h1 className="album-titulo">Mi Álbum</h1>
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          ✕ Cerrar sesión
        </button>
      </header>

      <div className="album-grid">
        {FOTOS.map(foto => (
          <div key={foto.id} className="album-card">
            <img
              className="album-img"
              src={foto.src}
              alt={foto.title}
              loading="lazy"
            />
            <div className="album-overlay">
              <span className="album-overlay-text">{foto.title}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
