// Mensaje.tsx
// Mensaje de confirmacion o error con el mismo estilo suave de la app.
// Se usa en todas las pantallas para no repetir codigo.
import React, { useEffect, useState } from 'react';
import './Mensaje.css';

interface Props {
  tipo?: 'exito' | 'error';
  children: React.ReactNode;
  // Milisegundos antes de que se oculte solo. Con 0 se queda fijo
  // (util para errores que se quitan cuando el usuario corrige algo).
  duracion?: number;
}

const Mensaje: React.FC<Props> = ({ tipo = 'exito', children, duracion = 4000 }) => {
  const [visible, setVisible] = useState(true);
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    if (!duracion) return;
    const t1 = setTimeout(() => setSaliendo(true), duracion);
    const t2 = setTimeout(() => setVisible(false), duracion + 300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [duracion]);

  if (!visible) return null;

  return (
    <div
      className={`mensaje mensaje-${tipo} ${saliendo ? 'mensaje-salida' : ''}`}
      role={tipo === 'error' ? 'alert' : 'status'}
    >
      <span className="mensaje-icono">{tipo === 'exito' ? '✓' : '!'}</span>
      <span className="mensaje-texto">{children}</span>
    </div>
  );
};

export default Mensaje;