# Mi Peluquería Virtual — Frontend

Sistema web para la gestión de citas en peluquerías.

Aplicación web desarrollada con **React y TypeScript** para la gestión integral de citas en peluquerías. El sistema permite a los clientes consultar servicios, reservar citas y gestionar sus pagos, mientras que los estilistas administran sus agendas y el administrador gestiona los recursos del establecimiento.

## Demo

🔗 **Demo en línea:** https://katherine319-code.github.io/despliegue-peluqueria/

## Tecnologías utilizadas

- React 18
- TypeScript
- Vite
- Axios
- CSS modular por componente

## Funcionalidades principales

### Clientes
- Registro e inicio de sesión.
- Consulta y selección de servicios.
- Reserva de citas.
- Consulta y cancelación de citas.
- Selección del método de pago: efectivo o PSE.

### Estilistas
- Inicio de sesión con credenciales asignadas por el administrador.
- Consulta de agenda diaria.
- Visualización del calendario mensual.
- Gestión de las citas asignadas.

### Administrador
- Inicio de sesión administrativo.
- Gestión de estilistas.
- Administración de servicios.
- Gestión general del sistema.

## Arquitectura del proyecto

El frontend está desarrollado con React y TypeScript y se comunica con un backend mediante peticiones HTTP utilizando Axios.

La aplicación está organizada por módulos y separa los componentes visuales, servicios de comunicación con la API y tipos compartidos.

## Estructura del proyecto

```text
src/
├── assets/
├── components/
│   ├── Admin/
│   ├── Auth/
│   ├── Booking/
│   ├── Citas/
│   ├── EstilistaAuth/
│   ├── EstilistaCalendar/
│   ├── Home/
│   ├── Payment/
│   └── Services/
├── services/
│   ├── api.ts
│   └── estilistaApi.ts
├── types/
├── App.tsx
└── main.tsx
```

## Requisitos previos

- Node.js 18 o superior.
- npm 9 o superior.

## Instalación y ejecución

1. Clonar el repositorio:

```bash
git clone https://github.com/Katherine319-code/mi-peluqueria-virtual.git
```

2. Ingresar a la carpeta del proyecto:

```bash
cd mi-peluqueria-virtual
```

3. Instalar dependencias:

```bash
npm install
```

4. Ejecutar el servidor de desarrollo:

```bash
npm run dev
```

5. Abrir en el navegador:

```text
http://localhost:5173
```

## Configuración del backend

El frontend requiere conexión con el backend para realizar las operaciones del sistema.

La URL base de la API se configura en los servicios ubicados en:

- `src/services/api.ts`
- `src/services/estilistaApi.ts`

Por defecto apunta al backend desplegado, así que no necesitas levantar nada más para probarlo en local.

## Sobre el backend

El código del backend (Java, Spring Boot) está en un repositorio privado. Si te interesa revisarlo, escríbeme y te doy acceso.

## Autora

**Katherine Bonilla García**

Proyecto desarrollado como parte del proceso de formación en Análisis y Desarrollo de Software en el SENA.

GitHub: [@Katherine319-code](https://github.com/Katherine319-code)

## Licencia

© 2026 Katherine Bonilla García. Todos los derechos reservados.

Este código se publica solo para que pueda ser visto y evaluado como parte de mi portafolio. No se permite copiarlo, redistribuirlo ni usarlo con fines comerciales sin mi autorización por escrito.