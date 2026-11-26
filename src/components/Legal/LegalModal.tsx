import { useEffect } from 'react';
import TerminosScreen from '../Terminos/TerminosScreen';
import PoliticaCookiesScreen from '../Cookies/PoliticaCookiesScreen';
import PoliticaDatosScreen from '../Datos/PoliticaDatosScreen';
import './LegalModal.css';

export type LegalTipo = 'datos' | 'terminos' | 'cookies';

interface Props {
  activa: LegalTipo;
  onCambiar: (tipo: LegalTipo) => void;
  onCerrar: () => void;
}

const PESTANAS: { tipo: LegalTipo; nombre: string }[] = [
  { tipo: 'datos', nombre: 'Política de Privacidad' },
  { tipo: 'terminos', nombre: 'Términos y Condiciones' },
  { tipo: 'cookies', nombre: 'Cookies' },
];

const TEXTOS: Record<LegalTipo, { titulo: string; intro: string; resumen: string }> = {
  datos: {
    titulo: 'Política de Privacidad',
    intro:
      'En Mi Peluquería Virtual valoramos tu privacidad. Esta política explica cómo recopilamos, usamos y protegemos tu información personal, de acuerdo con la Ley 1581 de 2012.',
    resumen:
      'Tu información será utilizada únicamente para brindarte nuestros servicios, gestionar tus citas y cumplir con nuestras obligaciones legales.',
  },
  terminos: {
    titulo: 'Términos y Condiciones',
    intro:
      'Estas son las reglas para usar Mi Peluquería Virtual: tu cuenta, tus citas, los pagos, las reprogramaciones y las devoluciones.',
    resumen:
      'Si pagaste por un medio electrónico y cancelas o no asistes, puedes reprogramar tu cita una sola vez con el mismo dinero.',
  },
  cookies: {
    titulo: 'Política de Cookies',
    intro: 'Te contamos qué guardamos en tu navegador y para qué lo usamos.',
    resumen:
      'Solo guardamos lo necesario para mantener tu sesión iniciada. No usamos cookies de publicidad ni de analítica.',
  },
};

const IconoCandado = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

const IconoEscudo = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3l8 3v6c0 4.5-3.2 8.3-8 9-4.8-.7-8-4.5-8-9V6l8-3z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export default function LegalModal({ activa, onCambiar, onCerrar }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    document.addEventListener('keydown', onKey);
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = anterior;
    };
  }, [onCerrar]);

  const textos = TEXTOS[activa];

  return (
    <div className="legal-backdrop" onClick={onCerrar}>
      <div
        className="legal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-titulo"
        onClick={e => e.stopPropagation()}
      >
        <header className="legal-header">
          <span className="legal-icono"><IconoCandado /></span>
          <h2 id="legal-titulo" className="legal-titulo">{textos.titulo}</h2>
          <button className="legal-x" onClick={onCerrar} aria-label="Cerrar">×</button>
        </header>

        <p className="legal-intro">{textos.intro}</p>

        <div className="legal-tabs" role="tablist">
          {PESTANAS.map(p => (
            <button
              key={p.tipo}
              role="tab"
              aria-selected={activa === p.tipo}
              className={`legal-tab ${activa === p.tipo ? 'legal-tab-activa' : ''}`}
              onClick={() => onCambiar(p.tipo)}
            >
              {p.nombre}
            </button>
          ))}
        </div>

        <div className="legal-scroll" key={activa}>
          <div className="legal-resumen">
            <span className="legal-resumen-icono"><IconoEscudo /></span>
            <p>{textos.resumen}</p>
          </div>

          <div className="legal-contenido">
            {activa === 'terminos' && <TerminosScreen onVolver={onCerrar} />}
            {activa === 'cookies' && <PoliticaCookiesScreen onVolver={onCerrar} />}
            {activa === 'datos' && <PoliticaDatosScreen onVolver={onCerrar} />}
          </div>
        </div>

        <footer className="legal-footer">
          <button className="legal-cerrar" onClick={onCerrar}>Cerrar</button>
        </footer>
      </div>
    </div>
  );
}