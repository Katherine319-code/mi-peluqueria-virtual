import axios from 'axios';
import { AuthResponse, Cita, Estilista, LoginRequest, Servicio, Usuario } from '../types';

const api = axios.create({
  baseURL: 'https://mi-peluqueria-virtual-backend.onrender.com',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const mapServicio = (s: any): Servicio => ({
  id: Number(s.id),
  nombre: s.nombre,
  descripcion: s.descripcion || '',
  precio: Number(s.precio || 0),
  duracion: Number(s.duracionMinutos || s.duracion || 0),
  rating: Number(s.rating || 5),
  categoria: inferCategoria(s.nombre),
});

const mapCita = (c: any): Cita => ({
  id: Number(c.id),
  clienteId: c.clienteId,
  clienteNombre: c.clienteNombre,
  estilistaId: c.estilistaId,
  estilista: c.estilistaNombre || c.estilista || '',
  fecha: c.fecha,
  hora: String(c.hora || '').slice(0, 5),
  metodoPago: c.pagada ? 'PSE' : 'EFECTIVO',
  estado: c.estado,
  servicio: {
    id: Number(c.servicioId),
    nombre: c.servicioNombre,
    descripcion: '',
    precio: Number(c.servicioPrecio || c.total || 0),
    duracion: Number(c.servicioDuracion || 0),
    rating: 5,
    categoria: inferCategoria(c.servicioNombre),
  },
});

const inferCategoria = (nombre = ''): Servicio['categoria'] => {
  const value = nombre.toLowerCase();
  if (value.includes('tinte') || value.includes('tratamiento')) return 'Tinte';
  if (value.includes('manicure') || value.includes('uña') || value.includes('maquillaje')) return 'Manicure';
  if (value.includes('corte') || value.includes('barba')) return 'Corte';
  return 'Otro';
};

export const registrarUsuario = async (
  usuario: { nombres: string; apellidos: string; correo: string; contrasena: string; telefono: string },
  aceptaLegal: boolean
): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/api/auth/registro', {
    nombre: usuario.nombres,
    apellido: usuario.apellidos,
    correo: usuario.correo,
    password: usuario.contrasena,
    telefono: usuario.telefono,
    aceptaLegal,
  });
  return data;
};

export const loginUsuario = async (
  req: LoginRequest,
  aceptaLegal?: boolean
): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/api/auth/login', {
    correo: req.correo,
    password: req.contrasena,
    aceptaLegal,
  });
  return data;
};

export const listarServicios = async (): Promise<Servicio[]> => {
  const { data } = await api.get('/api/servicios');
  return data.map(mapServicio);
};

export const crearServicio = async (servicio: Omit<Servicio, 'id' | 'rating' | 'categoria'>): Promise<Servicio> => {
  const { data } = await api.post('/api/servicios', {
    nombre: servicio.nombre,
    descripcion: servicio.descripcion,
    precio: servicio.precio,
    duracionMinutos: servicio.duracion,
    activo: true,
  });
  return mapServicio(data);
};

export const listarEstilistas = async (): Promise<Estilista[]> => {
  const { data } = await api.get('/api/estilistas');
  return data.map((e: any) => ({ ...e, apellidos: e.apellidos || e.apellido || '' }));
};

export const crearEstilista = async (payload: {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
  especialidad: string;
}): Promise<Estilista> => {
  const { data } = await api.post('/api/estilistas', payload);
  return { ...data, apellidos: data.apellidos || data.apellido || '' };
};

export const guardarCita = async (cita: {
  clienteId: number;
  estilistaId: number;
  fecha: string;
  hora: string;
  metodoPago: string;
  servicioId: number;
  total: number;
}): Promise<Cita> => {
  const { data } = await api.post('/api/citas', cita);
  return mapCita(data);
};

export const listarCitasCliente = async (clienteId: number): Promise<Cita[]> => {
  const { data } = await api.get(`/api/citas/cliente/${clienteId}`);
  return data.map(mapCita);
};

export const listarTodasLasCitas = async (): Promise<Cita[]> => {
  const { data } = await api.get('/api/citas');
  return data.map(mapCita);
};

export const actualizarEstadoCita = async (id: number, estado: Cita['estado']): Promise<Cita> => {
  const { data } = await api.put(`/api/citas/${id}/estado`, { estado });
  return mapCita(data);
};

export const cancelarCitaApi = async (id: number): Promise<void> => {
  await api.put(`/api/citas/${id}/estado`, { estado: 'CANCELADA' });
};

export const obtenerEstilistaPorUsuario = async (usuarioId: number): Promise<Estilista> => {
  const { data } = await api.get(`/api/estilistas/usuario/${usuarioId}`);
  return { ...data, apellidos: data.apellidos || data.apellido || '' };
};

export const loginConGoogle = async (
  idToken: string,
  aceptaLegal: boolean
): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/api/auth/google', {
    token: idToken,
    aceptaLegal,
  });
  return data;
};

export const desactivarServicio = async (id: number): Promise<void> => {
  await api.put(`/api/servicios/${id}/desactivar`);
};

export const desactivarEstilista = async (id: number): Promise<void> => {
  await api.put(`/api/estilistas/${id}/desactivar`);
};

export const obtenerUsuario = async (id: number): Promise<any> => {
  const { data } = await api.get(`/api/usuarios/${id}`);
  return data;
};

export const actualizarContacto = async (
  id: number,
  datos: { nombre: string; apellido: string; correo: string; telefono?: string; whatsapp?: string }
): Promise<any> => {
  const { data } = await api.put(`/api/usuarios/${id}`, datos);
  return data;
};

export const solicitarRecuperacion = async (correo: string): Promise<string> => {
  const { data } = await api.post('/api/auth/olvide-password', { correo });
  return data;
};

export const restablecerPassword = async (
  correo: string,
  codigo: string,
  nuevaPassword: string
): Promise<string> => {
  const { data } = await api.post('/api/auth/restablecer-password', { correo, codigo, nuevaPassword });
  return data;
};

export const actualizarServicio = async (
  id: number,
  servicio: Omit<Servicio, 'id' | 'rating' | 'categoria'>
): Promise<Servicio> => {
  const { data } = await api.put(`/api/servicios/${id}`, {
    nombre: servicio.nombre,
    descripcion: servicio.descripcion,
    precio: servicio.precio,
    duracionMinutos: servicio.duracion,
    activo: true,
  });
  return mapServicio(data);
};

export interface BloqueOcupado {
  inicio: string; // "15:00"
  fin: string;    // "17:00"
}

export const horasOcupadas = async (estilistaId: number, fecha: string): Promise<BloqueOcupado[]> => {
  const { data } = await api.get('/api/citas/ocupadas', { params: { estilistaId, fecha } });
  return data;
};

export const modificarCita = async (
  id: number,
  datos: { estilistaId: number; fecha: string; hora: string }
): Promise<Cita> => {
  try {
    const { data } = await api.put(`/api/citas/${id}`, {
      estilistaId: datos.estilistaId,
      fecha: datos.fecha,
      hora: datos.hora,
    });
    return mapCita(data);
  } catch (error: unknown) {
    let mensaje = 'No se pudo modificar la cita. Intenta de nuevo.';

    if (axios.isAxiosError(error)) {
      const data = error.response?.data;
      const estado = error.response?.status;

      if (typeof data === 'string' && data) {
        mensaje = data;
      } else if (estado === 404 || estado === 405) {
        mensaje = 'El servidor todavía no tiene la opción de modificar citas.';
      }
    }

    throw new Error(mensaje, { cause: error });
  }
};


