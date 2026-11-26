import { useState } from 'react';
import './CookieBanner.css';

interface Props {
  onVerPolitica: () => void;
}

const CLAVE = 'cookies_aceptadas';

export default function CookieBanner({ onVerPolitica }: Props) {
  const [visible, setVisible] = useState(() => {
    try {
      return localStorage.getItem(CLAVE) !== 'si';
    } catch {
      return true;
    }
  });

  if (!visible) return null;

  const aceptar = () => {
    try {
      localStorage.setItem(CLAVE, 'si');
    } catch {
      // sin almacenamiento disponible: el aviso solo se oculta
    }
    setVisible(false);
  };

  return (
    <div className="cookie-backdrop">
      <div className="cookie-popup" role="dialog" aria-labelledby="cookie-titulo">
        <button
          className="cookie-x"
          onClick={() => setVisible(false)}
          aria-label="Cerrar"
        >
          ×
        </button>

        <div className="cookie-cabecera">
          <span className="cookie-icono">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
              <path d="M8.5 8.5v.01" />
              <path d="M16 15.5v.01" />
              <path d="M12 12v.01" />
              <path d="M11 17v.01" />
              <path d="M7 14v.01" />
            </svg>
          </span>
          <h2 id="cookie-titulo" className="cookie-titulo">Usamos cookies</h2>
        </div>

        <p className="cookie-texto">
          Solo usamos las necesarias para mantener tu sesión iniciada y que la
          plataforma funcione. No usamos cookies de publicidad.
        </p>

        <div className="cookie-acciones">
          <button className="cookie-btn-ghost" onClick={onVerPolitica}>
            Ver política
          </button>
          <button className="cookie-btn" onClick={aceptar}>
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}