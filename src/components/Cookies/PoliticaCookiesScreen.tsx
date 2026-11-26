import "./PoliticaCookiesScreen.css";

interface Props {
  onVolver: () => void;
}

export default function PoliticaCookiesScreen({ onVolver }: Props) {
  return (
    <div className="cookies-container">
      <button onClick={onVolver}>← Volver</button>

      <h1>Política de Cookies</h1>
      <p><em>Última actualización: noviembre de 2026</em></p>

      <h2>1. ¿Qué son las cookies?</h2>
      <p>Son pequeños archivos o datos que un sitio web guarda en tu navegador para recordar información, como tu sesión.</p>

      <h2>2. ¿Para qué las usamos?</h2>
      <p>Mi Peluquería Virtual las usa solo para que la plataforma funcione, por ejemplo para mantener tu sesión iniciada mientras agendas tus citas.</p>

      <h2>3. ¿Qué guardamos en tu navegador?</h2>
      <p>Mi Peluquería Virtual guarda únicamente lo siguiente:</p>
      <ul>
        <li><strong>token</strong>: identifica tu sesión para que puedas agendar y ver tus citas. Es necesario para que la plataforma funcione y se elimina cuando cierras sesión.</li>
        <li><strong>cookies_aceptadas</strong>: recuerda que ya viste este aviso para no mostrártelo otra vez.</li>
      </ul>
      <p>No usamos cookies de publicidad ni de analítica.</p>

      <h2>4. Cookies de terceros</h2>
      <p>Si usas el botón de iniciar sesión con Google, Google puede guardar sus propias cookies (por ejemplo, g_state) para gestionar el acceso. Su uso se rige por la política de privacidad de Google.</p>

      <h2>5. ¿Cómo desactivarlas?</h2>
      <p>Puedes borrarlas o bloquearlas desde la configuración de tu navegador. Si lo haces, algunas funciones, como mantener tu sesión, pueden dejar de funcionar.</p>

           <h2>6. Tus derechos</h2>
      <p>Conforme a la Ley 1581 de 2012, puedes conocer, actualizar y solicitar la eliminación de tus datos escribiendo a hlkatherine319@gmail.com. Más información en la Política de Tratamiento de Datos Personales y Privacidad.</p>
      </div>
  );
}