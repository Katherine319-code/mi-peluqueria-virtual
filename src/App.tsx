import React, { useEffect, useState, useRef } from 'react';
import { Usuario, Servicio, Cita, Screen, Estilista } from './types';
import { cancelarCitaApi, guardarCita, listarCitasCliente, obtenerEstilistaPorUsuario, modificarCita } from './services/api';

import AuthScreen     from './components/Auth/AuthScreen';
import HomeScreen     from './components/Home/HomeScreen';
import ServicesScreen from './components/Services/ServicesScreen';
import BookingScreen, { DatosModificacion } from './components/Booking/BookingScreen';
import PaymentScreen  from './components/Payment/PaymentScreen';
import CitasScreen    from './components/Citas/CitasScreen';
import CalendarioMes   from './components/EstilistaCalendar/CalendarioMes';
import AgendaDia       from './components/EstilistaCalendar/AgendaDia';
import EstilistaPerfil from './components/EstilistaCalendar/EstilistaPerfil';
import AdminDashboard  from './components/Admin/AdminDashboard';
import ProfileScreen   from './components/Profile/ProfileScreen';
import './barra-inferior.css';

import LegalModal from './components/Legal/LegalModal';
import CookieBanner from './components/Cookies/CookieBanner';

const App: React.FC = () => {
  const [screen, setScreen]             = useState<Screen>('auth');
  const [user, setUser]                 = useState<Usuario | null>(null);
  const [selectedService, setSelectedService] = useState<Servicio | null>(null);
  const [pendingCita, setPendingCita]   = useState<(Omit<Cita, 'id' | 'estado'> & { estilistaId: number }) | null>(null);
  const [citas, setCitas]               = useState<Cita[]>([]);
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [justModified, setJustModified]   = useState(false);
  const [citaAModificar, setCitaAModificar] = useState<Cita | null>(null);
  const [legal, setLegal] = useState<'terminos' | 'cookies' | 'datos' | null>(null);

  const [estilista, setEstilista]             = useState<Estilista | null>(null);
  const [fechaSeleccionada, setFechaSeleccionada] = useState('');

  const goTo = (s: Screen) => {
    if (s === 'auth') { setUser(null); setCitas([]); localStorage.removeItem('token'); }
    // Si sales de la reserva (por ejemplo con "Cancelar"), se sale del modo modificar
    if (s !== 'booking') setCitaAModificar(null);
    setScreen(s);
  };

  useEffect(() => {
    if (!user?.id || user.rol === 'ADMIN') return;
    listarCitasCliente(user.id).then(setCitas).catch(() => setCitas([]));
  }, [user]);

  const handleLogin = async (u: Usuario) => {
    setUser(u);
    if (u.token) localStorage.setItem('token', u.token);
    if (u.rol === 'ADMIN') {
      setScreen('admin');
    } else if (u.rol === 'ESTILISTA' && u.id) {
      try {
        const est = await obtenerEstilistaPorUsuario(u.id);
        setEstilista(est);
        setScreen('estilista-calendario');
      } catch {
        alert('No se pudo cargar tu perfil de estilista.');
        setScreen('auth');
      }
    } else {
      setScreen('home');
    }
  };

  const handleBookingConfirm = (cita: Omit<Cita, 'id' | 'estado'> & { estilistaId: number }) => {
    setPendingCita(cita); setScreen('payment');
  };

const pagandoRef = useRef(false);

const handlePagar = async (metodo: string): Promise<boolean> => {
  if (pagandoRef.current) return false;
  pagandoRef.current = true;
  if (!pendingCita || !user?.id) {
    pagandoRef.current = false;
    return false;
  }
  try {
    const saved = await guardarCita({
      clienteId: user.id,
      estilistaId: pendingCita.estilistaId,
      fecha: pendingCita.fecha,
      hora: pendingCita.hora,
      metodoPago: metodo,
      servicioId: pendingCita.servicio.id,
      total: pendingCita.servicio.precio,
    });
    setCitas(prev => [saved, ...prev]);
    setJustModified(false);
    setJustConfirmed(true);
    setScreen('citas');
    setTimeout(() => setJustConfirmed(false), 5000);
    return true;
  } catch (error: any) {
    alert('Error: ' + (error?.response?.data || error?.message));
    return false;
  } finally {
    pagandoRef.current = false;
  }
};

  const handleCancelarCita = async (id: number) => {
    try { await cancelarCitaApi(id); } catch { }
    setCitas(prev => prev.filter(c => c.id !== id));
  };

  // Desde Citas: se guarda la cita elegida y se abre la reserva con sus datos cargados
  const handleModificarCita = (cita: Cita) => {
    setCitaAModificar(cita);
    setSelectedService(cita.servicio);
    setScreen('booking');
  };

  // Desde la reserva en modo modificar. Si falla, lanza el error y BookingScreen lo muestra.
  const handleGuardarModificacion = async (id: number, datos: DatosModificacion) => {
    const actualizada = await modificarCita(id, {
      estilistaId: datos.estilistaId,
      fecha: datos.fecha,
      hora: datos.hora,
    });
    setCitas(prev => prev.map(c => (c.id === id ? actualizada : c)));
    setCitaAModificar(null);
    setJustConfirmed(false);
    setJustModified(true);
    setScreen('citas');
    setTimeout(() => setJustModified(false), 5000);
  };

  const handleDiaClick = (fecha: string) => {
    setFechaSeleccionada(fecha); setScreen('estilista-agenda-dia');
  };

const handleEstilistaLogout = () => {
  setEstilista(null);
  goTo('auth');
};

  return (
    <>
      {screen === 'auth' && (
  <AuthScreen onLogin={handleLogin} onVerLegal={setLegal} />
)}
      {screen === 'home'     && user && <HomeScreen user={user} onNavigate={goTo} />}
      {screen === 'services' && <ServicesScreen onNavigate={goTo} onSelectService={setSelectedService} />}
      {screen === 'booking'  && selectedService && (
        <BookingScreen
          servicio={selectedService}
          citaAModificar={citaAModificar}
          onNavigate={goTo}
          onConfirm={handleBookingConfirm}
          onModificar={handleGuardarModificacion}
        />
      )}
      {screen === 'payment'  && pendingCita && <PaymentScreen cita={pendingCita} onNavigate={goTo} onPagar={handlePagar} />}
      {screen === 'citas'    && (
        <CitasScreen
          citas={citas}
          justConfirmed={justConfirmed}
          justModified={justModified}
          onNavigate={goTo}
          onCancelar={handleCancelarCita}
          onModificar={handleModificarCita}
        />
      )}
      {screen === 'profile' && user && <ProfileScreen user={user} onNavigate={goTo} onLogout={() => goTo('auth')} onVerLegal={setLegal} />}
      {screen === 'admin'    && user?.rol === 'ADMIN' && <AdminDashboard user={user} onLogout={() => goTo('auth')} />}

      {screen === 'estilista-calendario' && estilista && (
        <CalendarioMes
          estilista={estilista}
          onDiaClick={handleDiaClick}
          onLogout={handleEstilistaLogout}
          onPerfil={() => setScreen('estilista-perfil')}
        />
      )}
      {screen === 'estilista-agenda-dia' && estilista && (
        <AgendaDia
          estilista={estilista}
          fecha={fechaSeleccionada}
          onVolver={() => setScreen('estilista-calendario')}
          onLogout={handleEstilistaLogout}
          onPerfil={() => setScreen('estilista-perfil')}
        />
      )}
      {screen === 'estilista-perfil' && estilista && (
        <EstilistaPerfil
          estilista={estilista}
          onVolverCalendario={() => setScreen('estilista-calendario')}
          onLogout={handleEstilistaLogout}
        />
      )}

      {legal && (
  <LegalModal
    activa={legal}
    onCambiar={setLegal}
    onCerrar={() => setLegal(null)}
  />
)}

<CookieBanner
  onVerPolitica={() => setLegal('cookies')}
/>
    </>
  );
};

export default App;