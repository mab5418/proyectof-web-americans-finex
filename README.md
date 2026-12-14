# AMERICANS FINEX

Aplicación web para la gestión comercial y las reservas de **AMERICANS FINEX**, una empresa de herramientas y materiales de construcción con operaciones en El Alto y Sucre, Bolivia.

El proyecto incluye:

- Catálogo público de productos y categorías.
- Reservas de productos y consulta del estado con un código de seguimiento.
- Paneles diferenciados para vendedores y administradores.
- Venta de mostrador, control de inventario, historial de movimientos y reportes.
- Gestión de sucursales, vendedores, notificaciones y comprobantes.
- Autenticación con sesiones seguras y contraseñas almacenadas mediante hash.

## Tecnologías

- **Next.js 16** con App Router y React 19.
- **JavaScript** (ES6+) y **Tailwind CSS 4**.
- **PostgreSQL** en Neon, administrado con **Prisma**.
- **Zod** para validación de datos.
- **Cloudinary** para imágenes de productos.
- **Resend** para el envío de invitaciones por correo.
- **jsPDF** y **Recharts** para comprobantes y reportes.

## Requisitos

- Node.js compatible con Next.js 16.
- npm (el proyecto usa `package-lock.json`).
- Una base de datos PostgreSQL de Neon y su cadena de conexión.
- Opcionalmente, una cuenta de Cloudinary y una clave de Resend para imágenes remotas y correos.

## Instalación

1. Instala las dependencias:

```bash
npm ci
```

El script `postinstall` ejecuta `prisma generate` para preparar el cliente de Prisma.

2. Crea el archivo de variables de entorno a partir de la plantilla:

En PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Completa los valores reales en `.env`. El archivo `.env` está excluido del repositorio y no debe versionarse.

## Variables de entorno

La plantilla de referencia es `.env.example`. Las variables son:

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Conexión agrupada (pooled) a PostgreSQL. Se usa en tiempo de ejecución. |
| `DIRECT_URL` | Conexión directa a PostgreSQL. Se usa para migraciones y seed. |
| `ADMIN_NOMBRE` | Nombre del administrador inicial creado por el seed. |
| `ADMIN_EMAIL` | Correo del administrador inicial. |
| `ADMIN_CONTRASENA` | Contraseña temporal del administrador inicial. Cámbiala después del primer ingreso. |
| `CLOUDINARY_CLOUD_NAME` | Nombre de la nube de Cloudinary. |
| `CLOUDINARY_API_KEY` | Clave de API de Cloudinary. |
| `CLOUDINARY_API_SECRET` | Secreto de API de Cloudinary. |
| `NEXT_PUBLIC_APP_URL` | URL pública del sitio. Se usa para verificar el origen de las peticiones y construir enlaces. |
| `RESEND_API_KEY` | Clave de Resend para enviar invitaciones. Si falta, el enlace puede copiarse manualmente. |
| `RESEND_FROM` | Remitente verificado en Resend. |

No publiques credenciales reales ni subas el archivo `.env` al repositorio.

## Base de datos

Con las variables `DATABASE_URL` y `DIRECT_URL` configuradas:

```bash
# Aplicar migraciones en desarrollo
npm run db:migrate

# Cargar los datos iniciales (incluye el administrador)
npm run db:seed
```

Otros comandos disponibles:

```bash
# Aplicar migraciones en un entorno desplegado
npm run db:deploy

# Regenerar el cliente de Prisma
npm run db:generate

# Abrir Prisma Studio
npm run db:studio
```

## Desarrollo

Inicia el servidor de desarrollo:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador. La página se actualiza automáticamente al modificar los archivos.

## Compilación y ejecución en producción

```bash
npm run build
npm start
```

## Calidad del código

```bash
npm run lint
```

## Rutas principales

- `/`: inicio del sitio público.
- `/productos`: catálogo de productos.
- `/productos/[slug]`: detalle de un producto.
- `/reserva`: formulario de reserva.
- `/rastreo`: consulta del estado de una reserva.
- `/rastreo/[codigo]`: resultado del seguimiento.
- `/login`: acceso a los paneles.
- `/vendedor`: panel de vendedor.
- `/vendedor/venta-mostrador`: registro de ventas de mostrador.
- `/admin`: panel de administración.
- `/admin/productos`, `/admin/inventario`, `/admin/ventas`, `/admin/vendedores`, `/admin/sucursales`, `/admin/historial` y `/admin/notificaciones`: módulos administrativos.

## Estructura del proyecto

```text
src/
  app/          Rutas, layouts y endpoints de la API (App Router)
  components/   Componentes de interfaz reutilizables
  lib/          Utilidades compartidas, validaciones y cliente HTTP
  server/       Acceso a datos, autenticación, servicios y validaciones de servidor
prisma/
  schema.prisma Modelo de datos
  migrations/   Migraciones de la base de datos
  seed.js       Datos iniciales
```

Las importaciones con el prefijo `@/` resuelven a `src/`, según la configuración de `jsconfig.json`.
