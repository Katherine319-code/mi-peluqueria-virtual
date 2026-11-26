import "./TerminosScreen.css";

interface Props {
  onVolver: () => void;
}

export default function TerminosScreen({ onVolver }: Props) {
  return (
    <div className="terminos-container">
      <button onClick={onVolver}>← Volver</button>

      <h1>Términos y Condiciones</h1>
      <p><em>Última actualización: noviembre de 2026</em></p>

      <h2>1. Aceptación</h2>
      <p>
        Al registrarte y usar Mi Peluquería Virtual aceptas estos términos y
        condiciones. Si no estás de acuerdo con alguno de ellos, te pedimos que
        no uses la plataforma.
      </p>

      <h2>2. ¿Qué es Mi Peluquería Virtual?</h2>
      <p>
        Es una plataforma para consultar los servicios de la peluquería, agendar
        citas con las estilistas disponibles y administrar tus citas desde el
        celular o el computador.
      </p>

      <h2>3. Tu cuenta</h2>
      <ul>
        <li>Debes darnos información real y mantenerla actualizada.</li>
        <li>Puedes registrarte con tu correo o con tu cuenta de Google.</li>
        <li>Eres responsable de cuidar tu contraseña y de lo que se haga con tu cuenta.</li>
        <li>Si olvidas tu contraseña, te enviaremos un código de verificación a tu correo para restablecerla.</li>
      </ul>

      <h2>4. Citas y cancelaciones</h2>
      <ul>
        <li>Las citas se agendan según la disponibilidad de la estilista, la fecha y la hora que elijas.</li>
        <li>Una cita queda confirmada cuando completas el proceso de pago en la plataforma.</li>
        <li>Puedes cancelar tu cita desde la sección "Citas" con mínimo 3 horas de anticipación a la hora agendada.</li>
        <li>Cancelar una cita se trata igual que no asistir a ella: se aplican las mismas reglas.</li>
        <li>Si elegiste pagar en efectivo y cancelas o no asistes a la cita, no se genera ninguna penalidad.</li>
      </ul>

      <h2>5. Pagos, reprogramaciones y devoluciones</h2>
      <p>
        El valor de cada servicio se muestra antes de confirmar la cita. Puedes
        pagar en efectivo o por medios electrónicos (PSE, Nequi o bancos).
      </p>
      <p>
        <strong>Si pagaste por un medio electrónico</strong> y cancelas o no
        asistes a tu cita:
      </p>
      <ul>
        <li>Puedes reprogramarla <strong>una sola vez</strong>, usando el mismo dinero que ya pagaste.</li>
        <li>Si cancelas o no asistes a la cita reprogramada, te devolveremos el dinero en un plazo de <strong>15 días</strong>.</li>
        <li>La devolución se hace <strong>a la misma cuenta desde la que realizaste el pago</strong>; no es posible devolverlo a otra cuenta.</li>
      </ul>
      <p>
        Para reprogramar o consultar una devolución, escríbenos a
        hlkatherine319@gmail.com.
      </p>
      <p>
        Lo anterior no limita los derechos que tienes como consumidor según la
        Ley 1480 de 2011 (Estatuto del Consumidor), como el derecho de retracto
        y la reversión del pago, cuando apliquen.
      </p>

      <h2>6. Uso adecuado</h2>
      <p>
        No puedes usar la plataforma para actividades ilegales, para hacerte
        pasar por otra persona ni para intentar acceder a cuentas ajenas.
        Podemos suspender cuentas que incumplan estas reglas.
      </p>

      <h2>7. Tratamiento de datos personales</h2>
      <p>
        Recogemos tus nombres, cédula, correo y, si los registras, teléfono y
        WhatsApp, solo para gestionar tu cuenta y tus citas. Los tratamos
        conforme a la Ley 1581 de 2012. Puedes conocer, actualizar o solicitar
        la eliminación de tus datos escribiendo a hlkatherine319@gmail.com. Más
        información sobre lo que guardamos en tu navegador en la Política de
        Cookies.
      </p>

      <h2>8. Responsabilidad</h2>
      <p>
        Hacemos lo posible para que la plataforma funcione sin interrupciones,
        pero no garantizamos que esté disponible todo el tiempo. No somos
        responsables por fallas de internet o de servicios de terceros, como el
        inicio de sesión con Google.
      </p>

      <h2>9. Cambios en estos términos</h2>
      <p>
        Podemos actualizar estos términos. La fecha de la última actualización
        aparece al inicio de esta página.
      </p>

      <h2>10. Contacto</h2>
      <p>hlkatherine319@gmail.com Más información en la Política de Tratamiento de Datos Personales y Privacidad y en la Política de Cookies</p>
    </div>
  );
}