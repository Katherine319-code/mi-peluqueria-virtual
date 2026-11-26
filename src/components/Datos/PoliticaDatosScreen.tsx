interface Props {
  onVolver: () => void;
}

export default function PoliticaDatosScreen({ onVolver }: Props) {
  return (
    <div className="datos-container">
      <button onClick={onVolver}>← Volver</button>

      <h1>Política de Tratamiento de Datos Personales y Privacidad</h1>
      <p><em>Vigente desde noviembre de 2026</em></p>

      <h2>1. Responsable del tratamiento</h2>
      <p>
        Mi Peluquería Virtual es la responsable del tratamiento de tus datos
        personales. Puedes contactarnos en hlkatherine319@gmail.com.
      </p>

      <h2>2. Datos que recogemos</h2>
      <ul>
        <li>Nombres, apellidos, cédula y correo electrónico.</li>
        <li>Tu contraseña, que usamos solo para validar tu acceso.</li>
        <li>Teléfono y WhatsApp, si decides registrarlos.</li>
        <li>Información de tus citas: servicio, fecha, hora, estilista, método y valor del pago.</li>
        <li>Si ingresas con Google: el nombre, apellido y correo de tu cuenta de Google.</li>
      </ul>
      <p>No te pedimos datos sensibles.</p>

      <h2>3. Para qué usamos tus datos</h2>
      <ul>
        <li>Crear y administrar tu cuenta.</li>
        <li>Agendar, confirmar, reprogramar y cancelar tus citas.</li>
        <li>Gestionar pagos y devoluciones.</li>
        <li>Enviarte códigos de verificación y comunicaciones sobre tus citas.</li>
        <li>Mantener la seguridad de la plataforma.</li>
      </ul>

      <h2>4. Tu autorización</h2>
      <p>
        Al marcar la casilla de esta política y registrarte o continuar con
        Google, nos autorizas de forma previa, expresa e informada para tratar
        tus datos con las finalidades descritas aquí.
      </p>

      <h2>5. Con quién compartimos tus datos</h2>
      <p>
        No vendemos tus datos. Solo los compartimos con proveedores necesarios
        para prestar el servicio, como el de pagos y el inicio de sesión con
        Google, y con las autoridades cuando la ley lo exija.
      </p>

      <h2>6. Tus derechos</h2>
      <p>Conforme a la Ley 1581 de 2012, puedes:</p>
      <ul>
        <li>Conocer, actualizar y rectificar tus datos.</li>
        <li>Pedir prueba de la autorización que nos diste.</li>
        <li>Ser informado sobre el uso que damos a tus datos.</li>
        <li>Revocar tu autorización y pedir que eliminemos tus datos, cuando la ley lo permita.</li>
        <li>Presentar quejas ante la Superintendencia de Industria y Comercio.</li>
      </ul>

      <h2>7. Cómo ejercer tus derechos</h2>
      <p>
        Escríbenos a hlkatherine319@gmail.com indicando tu nombre y qué
        necesitas. Responderemos dentro de los plazos que establece la Ley 1581
        de 2012.
      </p>

      <h2>8. Seguridad y conservación</h2>
      <p>
        Aplicamos medidas razonables para proteger tu información. La
        conservamos mientras tengas tu cuenta o mientras sea necesaria para
        cumplir obligaciones legales.
      </p>

      <h2>9. Cookies</h2>
      <p>
        Lo que guardamos en tu navegador está explicado en la Política de
        Cookies.
      </p>

      <h2>10. Cambios</h2>
      <p>
        Si actualizamos esta política, cambiaremos la fecha de vigencia que
        aparece al inicio.
      </p>
    </div>
  );
}