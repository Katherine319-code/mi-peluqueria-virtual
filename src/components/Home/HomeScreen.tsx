import React, { useEffect, useRef, useState } from 'react';
import { Usuario, Screen } from '../../types';
import logo from '../../assets/img/logo.png';
import homeIcon from '../../assets/img/home.png';
import calendarIcon from '../../assets/img/calendar.png';
import servicesIcon from '../../assets/img/services.png';
import userIcon from '../../assets/img/user.png';
import animacionWoman from '../../assets/animations/animacionwoman.mp4';
import animacionMan from '../../assets/animations/animacionman.mp4';
import './HomeScreen.css';

interface Props { user: Usuario; onNavigate: (screen: Screen) => void; }

/** Detecta si el usuario pidió menos movimiento en su dispositivo */
function usePrefiereMenosMovimiento(): boolean {
  const [reducir, setReducir] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const alCambiar = (e: MediaQueryListEvent) => setReducir(e.matches);
    mq.addEventListener('change', alCambiar);
    return () => mq.removeEventListener('change', alCambiar);
  }, []);

  return reducir;
}

/** Segundos que tarda cada video en aparecer y en desvanecerse */
const FUNDIDO = 1;

/**
 * Video decorativo sin marco: se reproduce solo, en bucle y sin sonido.
 * Aparece con un fundido al empezar y se desvanece antes de terminar,
 * así el salto del bucle nunca se nota.
 */
const VideoDeco: React.FC<{ src: string; className: string; reducirMovimiento: boolean }> = ({
  src,
  className,
  reducirMovimiento,
}) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    // Menos movimiento: imagen quieta y sin fundidos
    if (reducirMovimiento) {
      video.pause();
      video.style.opacity = '1';
      return;
    }

    video.play().catch(() => {});

    let frame = 0;
    const actualizar = () => {
      const duracion = video.duration;
      if (duracion && isFinite(duracion)) {
        const fundido = Math.min(FUNDIDO, duracion / 3);
        const entrada = Math.min(video.currentTime / fundido, 1);
        const salida = Math.min((duracion - video.currentTime) / fundido, 1);
        const t = Math.max(0, Math.min(entrada, salida));
        video.style.opacity = String(t * t * (3 - 2 * t)); // suavizado
      }
      frame = requestAnimationFrame(actualizar);
    };
    frame = requestAnimationFrame(actualizar);

    return () => cancelAnimationFrame(frame);
  }, [reducirMovimiento]);

  return (
    <video
      ref={ref}
      className={`home-deco ${className}`}
      src={src}
      autoPlay={!reducirMovimiento}
      loop
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
};

const HomeScreen: React.FC<Props> = ({ user, onNavigate }) => {
  const initials = (user.nombres?.[0] || 'M') + (user.apellidos?.[0] || 'P');
  const reducirMovimiento = usePrefiereMenosMovimiento();

  return (
    <div className="home-screen">
      <header className="auth-header">
        <img src={logo} alt="Mi Peluqueria Virtual" />
      </header>

      <div className="home-search-bar">
      
      </div>

      <main className="home-stage">
        <VideoDeco
          src={animacionWoman}
          className="home-deco--mujer"
          reducirMovimiento={reducirMovimiento}
        />

        <section className="home-content">
          <div className="avatar-circle" aria-hidden="true">{initials.toUpperCase()}</div>
          <h1 className="home-greeting">¡Hola, {user.nombres} {user.apellidos}!</h1>
          <p className="home-sub">Bienvenida a Mi Peluqueria virtual,<br />la belleza esta en tus manos...</p>
        </section>

        <VideoDeco
          src={animacionMan}
          className="home-deco--hombre"
          reducirMovimiento={reducirMovimiento}
        />
      </main>

      <nav className="bottom-nav" aria-label="Navegación principal">
        <button type="button" className="nav-item nav-active" aria-current="page" onClick={() => onNavigate('home')}>
          <img src={homeIcon} alt="" className="nav-icon-img" />
          <span>Inicio</span>
        </button>
        <button type="button" className="nav-item" onClick={() => onNavigate('citas')}>
          <img src={calendarIcon} alt="" className="nav-icon-img" />
          <span>Citas</span>
        </button>
        <button type="button" className="nav-item" onClick={() => onNavigate('services')}>
          <img src={servicesIcon} alt="" className="nav-icon-img" />
          <span>Servicios</span>
        </button>
        <button type="button" className="nav-item" onClick={() => onNavigate('profile')}>
          <img src={userIcon} alt="" className="nav-icon-img" />
          <span>Perfil</span>
        </button>
      </nav>
    </div>
  );
};

export default HomeScreen;