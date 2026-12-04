import React, { useEffect, useState } from 'react';
import { Usuario, Screen } from '../../types';
import { obtenerUsuario, actualizarContacto } from '../../services/api';
import Mensaje from '../Mensaje/Mensaje';
import logo from '../../assets/img/logo.png';
import homeIcon from '../../assets/img/home.png';
import calendarIcon from '../../assets/img/calendar.png';
import servicesIcon from '../../assets/img/services.png';
import userIcon from '../../assets/img/user.png';
import './ProfileScreen.css';
import './ProfileLegal.css';

type Legal = 'terminos' | 'datos' | 'cookies';

interface Props {
  user: Usuario;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  onVerLegal: (tipo: Legal) => void;
}

// El id cambia cada vez que se muestra un aviso, para que el componente Mensaje
// se vuelva a crear (y a mostrar) aunque el texto sea el mismo de la vez anterior.
interface AvisoPerfil {
  id: number;
  tipo: 'exito' | 'info';
  texto: string;
}

const Icono: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const ENLACES_LEGALES: { tipo: Legal; texto: string; icono: React.ReactNode }[] = [
  {
    tipo: 'terminos',
    texto: 'Términos y condiciones',
    icono: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M16 13H8" />
        <path d="M16 17H8" />
        <path d="M10 9H8" />
      </>
    ),
  },
  {
    tipo: 'datos',
    texto: 'Política de privacidad',
    icono: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    tipo: 'cookies',
    texto: 'Política de cookies',
    icono: (
      <>
        <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
        <path d="M8.5 8.5v.01" />
        <path d="M16 15.5v.01" />
        <path d="M12 12v.01" />
        <path d="M11 17v.01" />
        <path d="M7 14v.01" />
      </>
    ),
  },
];

const ProfileScreen: React.FC<Props> = ({ user, onNavigate, onLogout, onVerLegal }) => {
  const initials = (user.nombres?.[0] || 'M') + (user.apellidos?.[0] || 'P');

  const [telefono, setTelefono] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  // Ultimos valores guardados en el servidor, para saber si la clienta realmente cambio algo
  const [telefonoGuardado, setTelefonoGuardado] = useState('');
  const [whatsappGuardado, setWhatsappGuardado] = useState('');
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<AvisoPerfil | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user.id) return;
    obtenerUsuario(user.id)
      .then(data => {
        setTelefono(data.telefono || '');
        setWhatsapp(data.whatsapp || '');
        setTelefonoGuardado(data.telefono || '');
        setWhatsappGuardado(data.whatsapp || '');
      })
      .catch(() => {});
  }, [user.id]);

  const mostrarAviso = (tipo: AvisoPerfil['tipo'], texto: string) => {
    setAviso({ id: Date.now(), tipo, texto });
  };

  const guardarContacto = async () => {
    if (!user.id) return;
    setError('');
    setAviso(null);

    const telefonoNuevo = telefono.trim();
    const whatsappNuevo = whatsapp.trim();

    // Si no cambio nada, no se llama al servidor ni se dice que se actualizo algo
    if (telefonoNuevo === telefonoGuardado && whatsappNuevo === whatsappGuardado) {
      setTelefono(telefonoNuevo);
      setWhatsapp(whatsappNuevo);
      setEditando(false);
      mostrarAviso('info', 'No hiciste ningún cambio.');
      return;
    }

    setGuardando(true);
    try {
      await actualizarContacto(user.id, {
        nombre: user.nombres,
        apellido: user.apellidos,
        correo: user.correo,
        telefono: telefonoNuevo,
        whatsapp: whatsappNuevo,
      });
      setTelefono(telefonoNuevo);
      setWhatsapp(whatsappNuevo);
      setTelefonoGuardado(telefonoNuevo);
      setWhatsappGuardado(whatsappNuevo);
      mostrarAviso('exito', 'Datos actualizados correctamente.');
      setEditando(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'No se pudo actualizar la informacion.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="profile-screen">
      <header className="auth-header">
        <img src={logo} alt="Mi Peluqueria Virtual" />
      </header>

      <div className="profile-content">
        <div className="avatar-circle avatar-large">{initials.toUpperCase()}</div>
        <h2 className="profile-name">{user.nombres} {user.apellidos}</h2>

        <div className="profile-card">
          <div className="profile-field">
            <span className="profile-label">Correo</span>
            <span className="profile-value">{user.correo}</span>
          </div>
          {user.cedula && (
            <div className="profile-field">
              <span className="profile-label">Cedula</span>
              <span className="profile-value">{user.cedula}</span>
            </div>
          )}

          <div className="profile-field">
            <span className="profile-label">Telefono</span>
            {editando ? (
              <input
                className="profile-input"
                type="tel"
                placeholder="Ej: 3001234567"
                value={telefono}
                onChange={e => setTelefono(e.target.value)}
              />
            ) : (
              <span className="profile-value">{telefono || 'No registrado'}</span>
            )}
          </div>

          <div className="profile-field">
            <span className="profile-label">WhatsApp</span>
            {editando ? (
              <input
                className="profile-input"
                type="tel"
                placeholder="Ej: 3001234567"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
              />
            ) : (
              <span className="profile-value">{whatsapp || 'No registrado'}</span>
            )}
          </div>
        </div>

        {error && <Mensaje tipo="error" duracion={0}>{error}</Mensaje>}
        {aviso && <Mensaje key={aviso.id} tipo={aviso.tipo}>{aviso.texto}</Mensaje>}

        {editando ? (
          <button className="profile-save-btn" onClick={guardarContacto} disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </button>
        ) : (
          <button
            className="profile-edit-btn"
            onClick={() => { setEditando(true); setAviso(null); setError(''); }}
          >
            Editar telefono y WhatsApp
          </button>
        )}

        <button className="profile-logout-btn" onClick={onLogout}>
          Cerrar sesion
        </button>

        <div className="profile-legal-card">
          <p className="profile-legal-titulo">Información legal</p>
          {ENLACES_LEGALES.map(enlace => (
            <button
              key={enlace.tipo}
              type="button"
              className="profile-legal-item"
              onClick={() => onVerLegal(enlace.tipo)}
            >
              <span className="profile-legal-icono">
                <Icono>{enlace.icono}</Icono>
              </span>
              <span className="profile-legal-texto">{enlace.texto}</span>
              <span className="profile-legal-flecha">
                <Icono><path d="m9 18 6-6-6-6" /></Icono>
              </span>
            </button>
          ))}
        </div>
      </div>

      <nav className="bottom-nav">
        <div className="nav-item" onClick={() => onNavigate('home')}>
          <img src={homeIcon} alt="Inicio" className="nav-icon-img" />
          <span>Inicio</span>
        </div>
        <div className="nav-item" onClick={() => onNavigate('citas')}>
          <img src={calendarIcon} alt="Citas" className="nav-icon-img" />
          <span>Citas</span>
        </div>
        <div className="nav-item" onClick={() => onNavigate('services')}>
          <img src={servicesIcon} alt="Servicios" className="nav-icon-img" />
          <span>Servicios</span>
        </div>
        <div className="nav-item nav-active" onClick={() => onNavigate('profile')}>
          <img src={userIcon} alt="Perfil" className="nav-icon-img nav-icon-active" />
          <span>Perfil</span>
        </div>
      </nav>
    </div>
  );
};

export default ProfileScreen;