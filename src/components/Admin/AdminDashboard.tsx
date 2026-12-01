// cSpell:ignore actualizar Estado Cita
import React, { useEffect, useState } from 'react';
import { Cita, Estilista, Servicio, Usuario } from '../../types';
import {
  actualizarEstadoCita,
  actualizarServicio,
  crearEstilista,
  crearServicio,
  desactivarEstilista,
  desactivarServicio,
  listarEstilistas,
  listarServicios,
  listarTodasLasCitas,
} from '../../services/api';
import logo from '../../assets/img/logo.png';
import './AdminDashboard.css';

interface Props {
  user: Usuario;
  onLogout: () => void;
}

const CITAS_POR_PAGINA = 8;

const SERVICIO_FORM_VACIO = { nombre: '', descripcion: '', precio: 0, duracion: 45 };

const AdminDashboard: React.FC<Props> = ({ user, onLogout }) => {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [estilistas, setEstilistas] = useState<Estilista[]>([]);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [mensaje, setMensaje] = useState('');
  const [servicioForm, setServicioForm] = useState(SERVICIO_FORM_VACIO);
  const [editandoServicioId, setEditandoServicioId] = useState<number | null>(null);
  const [estilistaForm, setEstilistaForm] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    password: '',
    especialidad: '',
  });
  const [paginaCitas, setPaginaCitas] = useState(1);

  const cargarDatos = async () => {
    const [serviciosData, estilistasData, citasData] = await Promise.all([
      listarServicios(),
      listarEstilistas(),
      listarTodasLasCitas(),
    ]);
    setServicios(serviciosData);
    setEstilistas(estilistasData);
    setCitas(citasData);
  };

  useEffect(() => {
    cargarDatos().catch(() => setMensaje('No se pudo cargar la informacion del administrador.'));
  }, []);

  const estilistasActivos = estilistas.filter(e => e.activo !== false);

  const totalPaginasCitas = Math.max(1, Math.ceil(citas.length / CITAS_POR_PAGINA));
  const citasPaginadas = citas.slice(
    (paginaCitas - 1) * CITAS_POR_PAGINA,
    paginaCitas * CITAS_POR_PAGINA
  );

  useEffect(() => {
    if (paginaCitas > totalPaginasCitas) setPaginaCitas(totalPaginasCitas);
  }, [totalPaginasCitas, paginaCitas]);

  const guardarServicio = async (event: React.FormEvent) => {
    event.preventDefault();
    if (editandoServicioId) {
      await actualizarServicio(editandoServicioId, { ...servicioForm });
      setMensaje('Servicio actualizado correctamente.');
      setEditandoServicioId(null);
    } else {
      await crearServicio({ ...servicioForm });
      setMensaje('Servicio creado correctamente.');
    }
    setServicioForm(SERVICIO_FORM_VACIO);
    cargarDatos();
  };

  const iniciarEdicionServicio = (servicio: Servicio) => {
    setServicioForm({
      nombre: servicio.nombre,
      descripcion: servicio.descripcion,
      precio: servicio.precio,
      duracion: servicio.duracion,
    });
    setEditandoServicioId(servicio.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicionServicio = () => {
    setServicioForm(SERVICIO_FORM_VACIO);
    setEditandoServicioId(null);
  };

  const guardarEstilista = async (event: React.FormEvent) => {
    event.preventDefault();
    await crearEstilista(estilistaForm);
    setEstilistaForm({ nombre: '', apellido: '', correo: '', password: '', especialidad: '' });
    setMensaje('Estilista creado correctamente.');
    cargarDatos();
  };

  const cambiarEstado = async (cita: Cita, estado: Cita['estado']) => {
    await actualizarEstadoCita(cita.id, estado);
    setMensaje(`Cita marcada como ${estado.toLowerCase()}.`);
    cargarDatos();
  };

  const eliminarServicio = async (servicio: Servicio) => {
    const confirmar = window.confirm(`¿Eliminar el servicio "${servicio.nombre}"? Ya no aparecera disponible para nuevas citas.`);
    if (!confirmar) return;
    await desactivarServicio(servicio.id);
    setMensaje(`Servicio "${servicio.nombre}" eliminado.`);
    if (editandoServicioId === servicio.id) cancelarEdicionServicio();
    cargarDatos();
  };

  const eliminarEstilista = async (estilista: Estilista) => {
    const nombreCompleto = `${estilista.nombre} ${estilista.apellidos}`;
    const confirmar = window.confirm(`¿Eliminar a la estilista "${nombreCompleto}"? Ya no podra iniciar sesion ni recibir nuevas citas.`);
    if (!confirmar) return;
    await desactivarEstilista(estilista.id);
    setMensaje(`Estilista "${nombreCompleto}" eliminada.`);
    cargarDatos();
  };

  return (
    <div className="admin-screen">
      <header className="admin-header">
        <img src={logo} alt="Mi Peluqueria Virtual" />
        <div>
          <strong>{user.nombres} {user.apellidos}</strong>
          <button onClick={onLogout}>Salir</button>
        </div>
      </header>

      <main className="admin-content">
        <section className="admin-title-row">
          <div>
            <p>Panel administrador</p>
            <h1>Gestion de peluqueria</h1>
          </div>
          {mensaje && <span className="admin-message">{mensaje}</span>}
        </section>

        <section className="admin-stats">
          <div><span>{servicios.length}</span><p>Servicios</p></div>
          <div><span>{estilistasActivos.length}</span><p>Estilistas</p></div>
          <div><span>{citas.length}</span><p>Citas</p></div>
        </section>

        <section className="admin-grid">
          <form className="admin-panel" onSubmit={guardarServicio}>
            <h2>{editandoServicioId ? 'Editar servicio' : 'Nuevo servicio'}</h2>
            <input placeholder="Nombre" value={servicioForm.nombre} onChange={e => setServicioForm({ ...servicioForm, nombre: e.target.value })} required />
            <input placeholder="Descripcion" value={servicioForm.descripcion} onChange={e => setServicioForm({ ...servicioForm, descripcion: e.target.value })} required />
            <div className="admin-two-cols">
              <input type="number" placeholder="Precio" value={servicioForm.precio || ''} onChange={e => setServicioForm({ ...servicioForm, precio: Number(e.target.value) })} required />
              <input type="number" placeholder="Minutos" value={servicioForm.duracion} onChange={e => setServicioForm({ ...servicioForm, duracion: Number(e.target.value) })} required />
            </div>
            <div className="admin-form-actions">
              <button type="submit">{editandoServicioId ? 'Guardar cambios' : 'Crear servicio'}</button>
              {editandoServicioId && (
                <button type="button" className="admin-btn-secundario" onClick={cancelarEdicionServicio}>
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <form className="admin-panel" onSubmit={guardarEstilista}>
            <h2>Nuevo estilista</h2>
            <div className="admin-two-cols">
              <input placeholder="Nombre" value={estilistaForm.nombre} onChange={e => setEstilistaForm({ ...estilistaForm, nombre: e.target.value })} required />
              <input placeholder="Apellido" value={estilistaForm.apellido} onChange={e => setEstilistaForm({ ...estilistaForm, apellido: e.target.value })} required />
            </div>
            <input type="email" placeholder="Correo" value={estilistaForm.correo} onChange={e => setEstilistaForm({ ...estilistaForm, correo: e.target.value })} required />
            <input type="password" placeholder="Contrasena inicial" value={estilistaForm.password} onChange={e => setEstilistaForm({ ...estilistaForm, password: e.target.value })} required />
            <input placeholder="Especialidad" value={estilistaForm.especialidad} onChange={e => setEstilistaForm({ ...estilistaForm, especialidad: e.target.value })} required />
            <button>Crear estilista</button>
          </form>
        </section>

        <section className="admin-panel admin-table-panel">
          <h2>Agenda general</h2>
          <div className="admin-table">
            {citasPaginadas.map(cita => (
              <div className="admin-row" key={cita.id}>
                <div>
                  <strong>{cita.servicio.nombre}</strong>
                  <span>{cita.clienteNombre} con {cita.estilista}</span>
                </div>
                <span>{cita.fecha} {cita.hora}</span>
                <span>{cita.estado}</span>
                <div className="admin-actions">
                  <button onClick={() => cambiarEstado(cita, 'FINALIZADA')}>Finalizar</button>
                  <button onClick={() => cambiarEstado(cita, 'CANCELADA')}>Cancelar</button>
                </div>
              </div>
            ))}
            {citas.length === 0 && <p className="admin-empty">Aun no hay citas registradas.</p>}
          </div>

          {citas.length > CITAS_POR_PAGINA && (
            <div className="admin-pagination">
              <button
                onClick={() => setPaginaCitas(p => Math.max(1, p - 1))}
                disabled={paginaCitas === 1}
              >
                ← Anterior
              </button>
              <span className="admin-pagination-info">
                Pagina {paginaCitas} de {totalPaginasCitas}
              </span>
              <button
                onClick={() => setPaginaCitas(p => Math.min(totalPaginasCitas, p + 1))}
                disabled={paginaCitas === totalPaginasCitas}
              >
                Siguiente →
              </button>
            </div>
          )}
        </section>

        <section className="admin-panel admin-table-panel">
          <h2>Estilistas</h2>
          <div className="admin-table">
            {estilistasActivos.map(estilista => (
              <div className="admin-row" key={estilista.id}>
                <div>
                  <strong>{estilista.nombre} {estilista.apellidos}</strong>
                  <span>{estilista.correo}</span>
                </div>
                <span>{estilista.especialidad || 'Sin especialidad'}</span>
                <span>{estilista.disponible ? 'Disponible' : 'No disponible'}</span>
                <div className="admin-actions">
                  <button onClick={() => eliminarEstilista(estilista)}>Eliminar</button>
                </div>
              </div>
            ))}
            {estilistasActivos.length === 0 && <p className="admin-empty">Aun no hay estilistas registrados.</p>}
          </div>
        </section>

        <section className="admin-panel admin-table-panel">
          <h2>Servicios activos</h2>
          <div className="admin-list">
            {servicios.map(servicio => (
              <span key={servicio.id} className="admin-servicio-chip">
                {servicio.nombre} · ${servicio.precio.toLocaleString('es-CO')} · {servicio.duracion} min
                <button className="admin-chip-editar" onClick={() => iniciarEdicionServicio(servicio)}>✎</button>
                <button className="admin-chip-eliminar" onClick={() => eliminarServicio(servicio)}>✕</button>
              </span>
            ))}
            {servicios.length === 0 && <p className="admin-empty">Aun no hay servicios registrados.</p>}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
