// BookingScreen.tsx
//muestra el tablero de donde se eligen las citas, con el servicio seleccionado, la fecha, hora y estilista. Al confirmar se pasa a la pantalla de pago.
import React, { useEffect, useMemo, useState } from 'react';
import { Servicio, Cita, Screen, Estilista } from '../../types';
import { listarEstilistas, horasOcupadas as obtenerHorasOcupadas, BloqueOcupado } from '../../services/api';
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

// Ajusta estas horas al horario real de la peluqueria.
const JORNADAS = [
  { inicio: '09:00', fin: '18:00' },
];

// Cada cuantos minutos se puede iniciar una cita
const INTERVALO_MIN = 30;

const aMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const aHHMM = (minutos: number) => {
  const h = String(Math.floor(minutos / 60)).padStart(2, '0');
  const m = String(minutos % 60).padStart(2, '0');
  return `${h}:${m}`;
};

// Genera las horas de inicio de cada jornada, cada 30 minutos
const generarHoras = (): string[] => {
  const horas: string[] = [];
  JORNADAS.forEach(j => {
    for (let m = aMinutos(j.inicio); m < aMinutos(j.fin); m += INTERVALO_MIN) {
      horas.push(aHHMM(m));
    }
  });
  return horas;
};

const HORAS_POSIBLES = generarHoras();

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

type EstadoHora = 'libre' | 'ocupada' | 'noAlcanza';

const BookingScreen: React.FC<Props> = ({ servicio, onNavigate, onConfirm }) => {
  const hoy = fechaDeHoyISO();
  const [estilistas, setEstilistas] = useState<Estilista[]>(ESTILISTAS_FALLBACK);
  const [estilistaId, setEstilistaId] = useState(ESTILISTAS_FALLBACK[0].id);
  const [fecha, setFecha] = useState(hoy);
  const [hora, setHora] = useState('14:00');
  const [ocupadas, setOcupadas] = useState<BloqueOcupado[]>([]);
  const [cargandoHoras, setCargandoHoras] = useState(true);
  const [errorHoras, setErrorHoras] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState('');

  // Dice si una hora de inicio sirve para ESTE servicio, segun su duracion:
  // - ocupada: el rango [hora, hora + duracion) se cruza con otra cita del estilista
  // - noAlcanza: el servicio terminaria despues del cierre de la jornada
  const estadoDeHora = (h: string, bloques: BloqueOcupado[]): EstadoHora => {
    const ini = aMinutos(h);
    const fin = ini + servicio.duracion;

    const jornada = JORNADAS.find(j => ini >= aMinutos(j.inicio) && ini < aMinutos(j.fin));
    if (jornada && fin > aMinutos(jornada.fin)) return 'noAlcanza';

    const choca = bloques.some(b => ini < aMinutos(b.fin) && fin > aMinutos(b.inicio));
    return choca ? 'ocupada' : 'libre';
  };

  useEffect(() => {
    listarEstilistas().then(data => {
      const activos = data.filter(e => e.activo);
      if (activos.length > 0) {
        setEstilistas(activos);
        setEstilistaId(activos[0].id);
      }
    }).catch(() => setEstilistas(ESTILISTAS_FALLBACK));
  }, []);

  // Cada vez que cambia el estilista o la fecha se consultan sus rangos ocupados.
  // Mientras llega la respuesta no se puede elegir hora ni confirmar.
  useEffect(() => {
    let activo = true;
    setCargandoHoras(true);
    setErrorHoras(false);
    setOcupadas([]);
    obtenerHorasOcupadas(estilistaId, fecha)
      .then(data => {
        if (!activo) return;
        setOcupadas(data);
        setCargandoHoras(false);
      })
      .catch(() => {
        if (!activo) return;
        setErrorHoras(true);
        setCargandoHoras(false);
      });
    return () => { activo = false; };
  }, [estilistaId, fecha]);

  // Si la fecha elegida es hoy, solo se muestran horas que aun no han pasado.
  const horasDisponibles = useMemo(() => {
    if (fecha !== hoy) return HORAS_POSIBLES;
    const ahora = horaActualHHMM();
    return HORAS_POSIBLES.filter(h => h > ahora);
  }, [fecha, hoy]);

  // Horas libres para este servicio con este estilista.
  const horasLibres = useMemo(
    () => horasDisponibles.filter(h => estadoDeHora(h, ocupadas) === 'libre'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [horasDisponibles, ocupadas, servicio.duracion]
  );

  // Si la hora seleccionada ya no esta libre, salta a la primera libre
  // (solo cuando ya llego la lista del servidor).
  useEffect(() => {
    if (cargandoHoras || errorHoras) return;
    if (horasLibres.length > 0 && !horasLibres.includes(hora)) {
      setHora(horasLibres[0]);
    }
  }, [horasLibres, hora, cargandoHoras, errorHoras]);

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
    if (confirmando || cargandoHoras) return;
    setError('');

    if (errorHoras) {
      setError('No se pudo verificar la disponibilidad. Revisa tu conexion e intenta de nuevo.');
      return;
    }
    if (fecha < hoy) {
      setError('No puedes elegir una fecha que ya paso.');
      return;
    }
    if (fecha === hoy && hora <= horaActualHHMM()) {
      setError('Esa hora ya paso. Elige otra hora disponible.');
      return;
    }
    if (estadoDeHora(hora, ocupadas) !== 'libre') {
      setError('Ese horario no esta disponible con este estilista. Elige otra hora.');
      return;
    }

    const estilista = estilistas.find(e => e.id === estilistaId) || estilistas[0];
    const nombreCompleto = `${estilista.nombre} ${estilista.apellido || estilista.apellidos || ''}`.trim();

    setConfirmando(true);
    try {
      // Ultima verificacion: otra persona pudo tomar ese horario mientras elegias.
      const frescas = await obtenerHorasOcupadas(estilista.id, fecha);
      if (estadoDeHora(hora, frescas) !== 'libre') {
        setOcupadas(frescas);
        setError('Ese horario ya fue tomado con este estilista. Elige otra hora.');
        setConfirmando(false);
        return;
      }
    } catch {
      setError('No se pudo verificar la disponibilidad. Intenta de nuevo.');
      setConfirmando(false);
      return;
    }

    onConfirm({ servicio, estilista: nombreCompleto, estilistaId: estilista.id, fecha, hora, metodoPago: 'EFECTIVO' });
    setConfirmando(false);
    onNavigate('payment');
  };

  const sinHoras = !cargandoHoras && !errorHoras && horasLibres.length === 0;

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
                disabled={cargandoHoras}
              >
                {cargandoHoras && <option value="">Consultando horas...</option>}
                {errorHoras && <option value="">No se pudieron cargar las horas</option>}
                {sinHoras && (
                  <option value="">
                    {horasDisponibles.length === 0
                      ? 'No hay horas disponibles hoy'
                      : 'Sin horas libres con este estilista'}
                  </option>
                )}
                {!cargandoHoras && !errorHoras && horasDisponibles.map(h => {
                  const estado = estadoDeHora(h, ocupadas);
                  const etiqueta =
                    estado === 'ocupada' ? `${h} (ocupada)` :
                    estado === 'noAlcanza' ? `${h} (no alcanza el tiempo)` : h;
                  return (
                    <option key={h} value={h} disabled={estado !== 'libre'}>
                      {etiqueta}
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
              disabled={cargandoHoras || errorHoras || horasLibres.length === 0 || confirmando}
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