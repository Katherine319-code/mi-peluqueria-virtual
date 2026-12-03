// BookingScreen.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { Servicio, Cita, Screen, Estilista } from '../../types';
import { listarEstilistas, horasOcupadas as obtenerHorasOcupadas } from '../../services/api';
import logo from '../../assets/img/logo.png';
import homeIcon from '../../assets/img/home.png';
import calendarIcon from '../../assets/img/calendar.png';
import servicesIcon from '../../assets/img/services.png';
import userIcon from '../../assets/img/user.png';
import './BookingScreen.css';

interface Props {
  servicio: Servicio;
  onNavigate: (screen: Screen) => void;
  onConfirm: (cita: Omit<Cita, 'id' | 'estado'> & { estilistaId: number }) => void;
}

const ESTILISTAS_FALLBACK: Estilista[] = [
  { id: 1, nombre: 'Hannah', apellido: 'Garcia', apellidos: 'Garcia', correo: 'hannah@peluqueria.com', activo: true },
  { id: 2, nombre: 'Sofia', apellido: 'Martinez', apellidos: 'Martinez', correo: 'sofia@peluqueria.com', activo: true },
];

const HORAS_POSIBLES = ['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00'];

const fechaDeHoyISO = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const horaActualHHMM = () => {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

const BookingScreen: React.FC<Props> = ({ servicio, onNavigate, onConfirm }) => {
  const hoy = fechaDeHoyISO();
  const [estilistas, setEstilistas] = useState<Estilista[]>(ESTILISTAS_FALLBACK);
  const [estilistaId, setEstilistaId] = useState(ESTILISTAS_FALLBACK[0].id);
  const [fecha, setFecha] = useState(hoy);
  const [hora, setHora] = useState('14:00');
  const [ocupadas, setOcupadas] = useState<string[]>([]);
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    listarEstilistas().then(data => {
      const activos = data.filter(e => e.activo);
      if (activos.length > 0) {
        setEstilistas(activos);
        setEstilistaId(activos[0].id);
      }
    }).catch(() => setEstilistas(ESTILISTAS_FALLBACK));
  }, []);

  // Cada vez que cambia el estilista o la fecha, se consultan sus horas ocupadas.
  // Las citas canceladas no cuentan, asi que al cancelar el horario se libera solo.
  useEffect(() => {
    let activo = true;
    obtenerHorasOcupadas(estilistaId, fecha)
      .then(data => {
        if (activo) setOcupadas(data.map(h => String(h).slice(0, 5)));
      })
      .catch(() => {
        if (activo) setOcupadas([]);
      });
    return () => { activo = false; };
  }, [estilistaId, fecha]);

  // Si la fecha elegida es hoy, solo se muestran horas que aun no han pasado.
  const horasDisponibles = useMemo(() => {
    if (fecha !== hoy) return HORAS_POSIBLES;
    const ahora = horaActualHHMM();
    return HORAS_POSIBLES.filter(h => h > ahora);
  }, [fecha, hoy]);

  // Horas que ni pasaron ni estan ocupadas por el estilista elegido.
  const horasLibres = useMemo(
    () => horasDisponibles.filter(h => !ocupadas.includes(h)),
    [horasDisponibles, ocupadas]
  );

  // Si la hora seleccionada ya no esta libre (cambiaste de estilista o de fecha),
  // se ajusta automaticamente a la primera hora libre.
  useEffect(() => {
    if (horasLibres.length > 0 && !horasLibres.includes(hora)) {
      setHora(horasLibres[0]);
    }
  }, [horasLibres, hora]);

  const handleFechaChange = (valor: string) => {
    setError('');
    if (valor < hoy) {
      setError('No puedes elegir una fecha que ya paso.');
      return;
    }
    setFecha(valor);
  };

  const handleEstilistaChange = (id: number) => {
    setError('');
    setEstilistaId(id);
  };

  const handleConfirmar = async () => {
    if (confirmando) return;
    setError('');

    if (fecha < hoy) {
      setError('No puedes elegir una fecha que ya paso.');
      return;
    }
    if (fecha === hoy && hora <= horaActualHHMM()) {
      setError('Esa hora ya paso. Elige otra hora disponible.');
      return;
    }

    const estilista = estilistas.find(e => e.id === estilistaId) || estilistas[0];
    const nombreCompleto = `${estilista.nombre} ${estilista.apellido || estilista.apellidos || ''}`.trim();

    setConfirmando(true);
    try {
      // Ultima verificacion: otra persona pudo tomar esa hora mientras elegias.
      const frescas = (await obtenerHorasOcupadas(estilista.id, fecha)).map(h => String(h).slice(0, 5));
      if (frescas.includes(hora)) {
        setOcupadas(frescas);
        setError('Esa hora ya fue tomada con este estilista. Elige otra hora.');
        setConfirmando(false);
        return;
      }
    } catch {
      // Si la consulta falla, igual el servidor valida al momento de pagar.
    }

    onConfirm({ servicio, estilista: nombreCompleto, estilistaId: estilista.id, fecha, hora, metodoPago: 'EFECTIVO' });
    setConfirmando(false);
    onNavigate('payment');
  };

  return (
    <div className="booking-screen">

      <header className="auth-header">
        <img src={logo} alt="Mi Peluquería Virtual" />
      </header>

      <div className="booking-search-bar">
      </div>

      <div className="booking-body">

        <div className="booking-left">
          <p className="booking-label">Servicio Seleccionado</p>
          <div className="selected-card">
            <div className="selected-row">
              <span className="sel-name">{servicio.nombre}</span>
              <span className="sel-price">${servicio.precio.toLocaleString('es-CO')}</span>
            </div>
            <p className="sel-meta">Duracion: &nbsp;&nbsp; {servicio.duracion} min</p>
          </div>

          {error && <div className="booking-error">{error}</div>}

          <div className="booking-field">
            <label>Fecha</label>
            <div className="input-with-icon">
              <input
                type="date"
                value={fecha}
                min={hoy}
                onChange={e => handleFechaChange(e.target.value)}
              />
            </div>
          </div>

          <div className="booking-field">
            <label>Hora</label>
            <div className="select-with-arrow">
              <select
                value={horasLibres.includes(hora) ? hora : ''}
                onChange={e => { setError(''); setHora(e.target.value); }}
              >
                {horasLibres.length === 0 && (
                  <option value="">
                    {horasDisponibles.length === 0
                      ? 'No hay horas disponibles hoy'
                      : 'Sin horas libres con este estilista'}
                  </option>
                )}
                {horasDisponibles.map(h => {
                  const ocupada = ocupadas.includes(h);
                  return (
                    <option key={h} value={h} disabled={ocupada}>
                      {ocupada ? `${h} (ocupada)` : h}
                    </option>
                  );
                })}
              </select>
              <span className="field-icon">∨</span>
            </div>
          </div>
        </div>

        <div className="booking-right">
          <div className="booking-field">
            <label>Estilista</label>
            <div className="select-with-arrow">
              <select value={estilistaId} onChange={e => handleEstilistaChange(Number(e.target.value))}>
                {estilistas.map(e => (
                  <option key={e.id} value={e.id}>
                    {`${e.nombre} ${e.apellido || e.apellidos || ''}`.trim()}
                  </option>
                ))}
              </select>
              <span className="field-icon">∨</span>
            </div>
          </div>

          <div className="action-btns">
            <button className="btn-outline-pink" onClick={() => onNavigate('services')}>
              Cancelar
            </button>
            <button
              className="btn-confirm"
              onClick={handleConfirmar}
              disabled={horasLibres.length === 0 || confirmando}
            >
              {confirmando ? 'Verificando...' : 'Confirmar'}
            </button>
          </div>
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
        <div className="nav-item nav-active" onClick={() => onNavigate('services')}>
          <img src={servicesIcon} alt="Servicios" className="nav-icon-img nav-icon-active" />
          <span>Servicios</span>
        </div>
        <div className="nav-item" onClick={() => onNavigate('profile')}>
          <img src={userIcon} alt="Perfil" className="nav-icon-img" />
          <span>Perfil</span>
        </div>
      </nav>
    </div>
  );
};

export default BookingScreen;