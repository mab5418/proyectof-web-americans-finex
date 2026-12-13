# Plan técnico — AMERICANS FINEX

Plan aprobado para el sistema web de venta al por mayor y menor de herramientas y materiales de construcción.

Las fases son entregables independientes, aunque se ejecutan secuencialmente porque cada una consume la base anterior.

## 1. Arquitectura general

### Decisiones técnicas

- **Next.js 16 con App Router y JavaScript**, conservando la versión y configuración actuales.
- **Server Components por defecto** para páginas, catálogo, seguimiento y consultas del dashboard.
- **Client Components únicamente** para carrito, filtros, formularios, animaciones, carga de imágenes y gráficos.
- **Neon PostgreSQL** como base de datos:
  - `DATABASE_URL`: conexión optimizada para funciones serverless.
  - `DIRECT_URL`: conexión directa para migraciones.
  - Prisma utilizará el adaptador compatible con Neon que indique su documentación vigente al momento de fijar dependencias.
- **Prisma ORM** mediante un cliente singleton en `src/server/db/prisma.js`.
- **Cloudinary** para imágenes remotas. Las cargas del administrador utilizarán firmas generadas en el servidor; la clave secreta nunca llegará al navegador.
- **Zod** para validar entradas de APIs y **Decimal.js** para cálculos monetarios exactos.
- **Recharts**, cargado con `next/dynamic`, para los gráficos administrativos.
- **CSS Modules** para animaciones complejas y **Tailwind CSS 4** para el resto de la interfaz.
- **Poppins** mediante `next/font/google`.

### Flujo de datos

```text
Página Server Component
        │
        ├── consulta directamente un servicio del servidor
        │
Componente cliente
        │
        └── fetch → /api/v1/... → validación → permisos → servicio → Prisma
```

Las reglas de negocio estarán en `src/server/services/`, no duplicadas entre páginas y rutas API. Las páginas de servidor no necesitan hacer peticiones HTTP contra su propio despliegue.

### Reglas críticas de negocio

1. **El precio mayorista se calcula por línea de producto**:
   - Si `cantidad >= producto.cantidadMinimaMayor`, se aplica `precioMayor`.
   - En caso contrario, se aplica `precioMenor`.
   - El interruptor Por Menor/Por Mayor solo cambia la visualización del catálogo.
   - El servidor siempre recalcula precios y totales; nunca acepta totales enviados por el navegador.

2. **Inventario separado por sucursal**:

   ```text
   stockDisponible = stockActual - stockReservado
   ```

3. **Ciclo de inventario de una reserva**:
   - Crear reserva: aumenta `stockReservado`.
   - Marcar “Listo para Entrega”: no modifica stock.
   - Confirmar pago y entrega: disminuye `stockActual` y `stockReservado`, y crea la venta.
   - Cancelar: disminuye únicamente `stockReservado`.
   - Venta directa de mostrador: disminuye `stockActual`.

4. Todas estas operaciones serán **transacciones de base de datos**, con actualizaciones condicionadas para impedir stock negativo y ventas simultáneas de una misma unidad.

5. Los artículos de reservas y ventas guardarán **nombre, SKU, precio y subtotal históricos**. Un cambio posterior del producto no alterará comprobantes anteriores.

6. Productos, vendedores y sucursales utilizan **desactivación/borrado lógico**. Las ventas, auditorías y movimientos no se eliminan.

### Autenticación y seguridad

- Sesiones opacas almacenadas en PostgreSQL:
  - Token aleatorio en cookie `HttpOnly`, `Secure` y `SameSite=Lax`.
  - En la base de datos se guarda solamente el hash del token.
  - Contraseñas mediante `scrypt`, sal aleatoria y comparación segura.
- Cada API protegida vuelve a comprobar rol, estado y sucursal. El diseño visual de una página nunca será la única barrera de seguridad.
- **El registro público no podrá crear vendedores libremente**. El formulario Register requerirá una invitación:
  - El administrador genera la invitación.
  - Rol y sucursal se obtienen de esa invitación, no de datos manipulables del navegador.
  - La invitación expira y queda invalidada después de utilizarse.
- El primer administrador se crea desde el seed con credenciales temporales proporcionadas por variables de entorno, nunca escritas en el repositorio.
- Las mutaciones autenticadas comprobarán el origen de la petición para reducir riesgos CSRF.

## 2. Estructura propuesta de `src/`

Los grupos entre paréntesis organizan layouts sin alterar las URLs.

```text
src/
├── app/
│   ├── layout.js
│   ├── globals.css
│   ├── error.js
│   ├── not-found.js
│   ├── sitemap.js
│   ├── robots.js
│   ├── favicon.ico
│   │
│   ├── (sitio)/
│   │   ├── layout.js
│   │   ├── page.js
│   │   ├── productos/
│   │   │   ├── page.js
│   │   │   └── [slug]/
│   │   │       └── page.js
│   │   ├── reserva/
│   │   │   └── page.js
│   │   └── rastreo/
│   │       └── [codigo]/
│   │           └── page.js
│   │
│   ├── login/
│   │   └── page.js
│   │
│   ├── vendedor/
│   │   ├── layout.js
│   │   ├── page.js
│   │   ├── venta-mostrador/
│   │   │   └── page.js
│   │   └── ventas/
│   │       └── [id]/
│   │           └── comprobante/
│   │               └── page.js
│   │
│   ├── admin/
│   │   ├── layout.js
│   │   ├── page.js
│   │   ├── notificaciones/
│   │   │   └── page.js
│   │   ├── productos/
│   │   │   ├── page.js
│   │   │   ├── nuevo/
│   │   │   │   └── page.js
│   │   │   └── [id]/
│   │   │       └── editar/
│   │   │           └── page.js
│   │   ├── inventario/
│   │   │   └── page.js
│   │   ├── vendedores/
│   │   │   └── page.js
│   │   ├── sucursales/
│   │   │   └── page.js
│   │   ├── ventas/
│   │   │   └── page.js
│   │   └── historial/
│   │       └── page.js
│   │
│   └── api/
│       └── v1/
│           ├── categorias/
│           │   └── route.js
│           ├── productos/
│           │   ├── route.js
│           │   └── [slug]/
│           │       └── route.js
│           ├── sucursales/
│           │   └── route.js
│           ├── reservas/
│           │   ├── route.js
│           │   └── [codigo]/
│           │       └── route.js
│           │
│           ├── auth/
│           │   ├── login/route.js
│           │   ├── registro/route.js
│           │   ├── logout/route.js
│           │   └── sesion/route.js
│           │
│           ├── vendedor/
│           │   ├── productos/route.js
│           │   ├── reservas/
│           │   │   ├── route.js
│           │   │   └── [id]/
│           │   │       └── estado/route.js
│           │   └── ventas/
│           │       ├── route.js
│           │       └── [id]/route.js
│           │
│           └── admin/
│               ├── dashboard/route.js
│               ├── cloudinary/
│               │   └── firma/route.js
│               ├── productos/
│               │   ├── route.js
│               │   └── [id]/
│               │       ├── route.js
│               │       └── imagenes/
│               │           ├── route.js
│               │           └── [imagenId]/route.js
│               ├── inventario/
│               │   └── [id]/route.js
│               ├── vendedores/
│               │   ├── route.js
│               │   ├── invitaciones/route.js
│               │   └── [id]/route.js
│               ├── sucursales/
│               │   ├── route.js
│               │   └── [id]/route.js
│               ├── ventas/route.js
│               ├── notificaciones/
│               │   ├── route.js
│               │   └── [id]/
│               │       └── leer/route.js
│               └── historial/
│                   ├── productos/route.js
│                   ├── inventario/route.js
│                   └── actividad/route.js
│
├── components/
│   ├── ui/
│   │   ├── boton.js
│   │   ├── campo.js
│   │   ├── modal.js
│   │   ├── paginacion.js
│   │   ├── estado-vacio.js
│   │   └── indicador-carga.js
│   │
│   ├── layout/
│   │   ├── sidebar.js
│   │   ├── sidebar-curve.js
│   │   ├── sidebar.module.css
│   │   ├── navegacion-movil.js
│   │   ├── logo.js
│   │   ├── footer.js
│   │   └── panel-navegacion.js
│   │
│   ├── seo/
│   │   └── local-business-json-ld.js
│   │
│   ├── landing/
│   │   ├── hero.js
│   │   ├── hero.module.css
│   │   ├── categorias-flip.js
│   │   ├── categoria-card.js
│   │   ├── nuestra-empresa.js
│   │   ├── testimonios-carrusel.js
│   │   ├── sucursales.js
│   │   └── mapa-sucursal.js
│   │
│   ├── productos/
│   │   ├── catalogo.js
│   │   ├── buscador-productos.js
│   │   ├── filtro-categorias.js
│   │   ├── interruptor-precios.js
│   │   ├── producto-card.js
│   │   └── producto-detalle.js
│   │
│   ├── reserva/
│   │   ├── reserva-provider.js
│   │   ├── carrito.js
│   │   ├── pasos-reserva.js
│   │   ├── paso-carrito.js
│   │   ├── paso-datos.js
│   │   ├── paso-confirmacion.js
│   │   ├── selector-sucursal.js
│   │   └── resumen-reserva.js
│   │
│   ├── rastreo/
│   │   └── estado-reserva.js
│   │
│   ├── auth/
│   │   ├── capsula-auth.js
│   │   ├── capsula-auth.module.css
│   │   ├── login-form.js
│   │   └── registro-invitado-form.js
│   │
│   ├── vendedor/
│   │   ├── bandeja-reservas.js
│   │   ├── acciones-reserva.js
│   │   ├── venta-mostrador.js
│   │   ├── exito-svg.js
│   │   ├── exito-svg.module.css
│   │   ├── comprobante.js
│   │   ├── comprobante-print.css
│   │   └── comprobante-whatsapp.js
│   │
│   └── admin/
│       ├── dashboard.js
│       ├── kpi-cards.js
│       ├── graficos-dashboard.js
│       ├── campana-notificaciones.js
│       ├── panel-notificaciones.js
│       ├── productos-admin.js
│       ├── producto-form.js
│       ├── cloudinary-uploader.js
│       ├── inventario-admin.js
│       ├── vendedores-admin.js
│       ├── sucursales-admin.js
│       ├── ventas-admin.js
│       └── historial-admin.js
│
├── server/
│   ├── db/
│   │   └── prisma.js
│   ├── api/
│   │   ├── errores.js
│   │   ├── respuestas.js
│   │   └── seguridad.js
│   ├── auth/
│   │   ├── hash.js
│   │   ├── sesiones.js
│   │   └── permisos.js
│   ├── validations/
│   │   ├── auth.js
│   │   ├── productos.js
│   │   ├── reservas.js
│   │   ├── ventas.js
│   │   └── admin.js
│   └── services/
│       ├── categorias.service.js
│       ├── sucursales.service.js
│       ├── usuarios.service.js
│       ├── productos.service.js
│       ├── inventario.service.js
│       ├── reservas.service.js
│       ├── ventas.service.js
│       ├── notificaciones.service.js
│       ├── dashboard.service.js
│       ├── auditoria.service.js
│       └── cloudinary.service.js
│
├── lib/
│   ├── constantes.js
│   ├── api-client.js
│   ├── dinero.js
│   ├── fechas.js
│   ├── precios.js
│   ├── whatsapp.js
│   └── seo.js
│
└── data/
    ├── contenido-oficial.js
    └── testimonios.js
```

### Responsabilidades importantes

- `(sitio)/layout.js`: sidebar, navegación móvil, footer y proveedor del carrito.
- `vendedor/layout.js` y `admin/layout.js`: protección visual y de servidor por rol.
- `reserva-provider.js`: Context + Reducer y persistencia versionada en `localStorage`.
- `precios.js`: única función compartida para determinar precio aplicable.
- `reservas.service.js` y `ventas.service.js`: transacciones de stock, venta, reserva, auditoría y notificaciones.
- `comprobante-print.css`: formato A4/A5, ocultación de controles y conservación de colores de impresión.

## 3. Estructura de `prisma/`

```text
prisma/
├── schema.prisma
├── seed.js
├── seed-data.js
└── migrations/
    └── [migraciones SQL generadas por Prisma]
```

- `seed-data.js`: ocho categorías, sucursales de El Alto y Sucre y sus horarios.
- `seed.js`: creación idempotente de datos iniciales y administrador bootstrap.
- `migrations/`: incluirá además restricciones `CHECK` e índices parciales que Prisma no expresa completamente en `schema.prisma`.

En la raíz se preparará `.env.example`. Como actualmente `.gitignore` ignora `.env*`, será necesario añadir la excepción `!.env.example`, manteniendo protegidos los archivos `.env` reales.

## 4. Esquema relacional

### Convenciones

- Identificadores internos: **UUID**.
- Códigos públicos de reserva/venta: texto único, aleatorio y no correlativo.
- Dinero: **NUMERIC(12,2)**; moneda `BOB`.
- Teléfonos: texto, nunca números enteros.
- Fechas: `TIMESTAMPTZ` en UTC.
- Horarios: `TIME` local con zona horaria `America/La_Paz`.
- Historiales: `JSONB` cuando sea necesario conservar estados completos.
- Claves foráneas históricas: `ON DELETE RESTRICT`.
- `Cascade` solamente para datos dependientes no históricos, como sesiones.

### Enumeraciones principales

- `RolUsuario`: `ADMIN`, `VENDEDOR`.
- `EstadoUsuario`: `ACTIVO`, `DESACTIVADO`.
- `TipoPrecio`: `MENOR`, `MAYOR`.
- `EstadoReserva`: `PENDIENTE`, `LISTA_ENTREGA`, `COMPLETADA`, `CANCELADA`.
- `OrigenVenta`: `RESERVA`, `MOSTRADOR`.
- `MetodoPago`: `EFECTIVO`, `QR`, `OTRO`.
- `TipoMovimientoInventario`: `ENTRADA`, `AJUSTE`, `RESERVA`, `LIBERACION_RESERVA`, `VENTA`.
- `TipoNotificacion`: `STOCK_BAJO`, `STOCK_AGOTADO`, `RESERVA_NUEVA`.
- `PrioridadNotificacion`: `ALTA`, `MEDIA`, `BAJA`.

### Tablas

| Tabla | Campos y responsabilidad |
|---|---|
| **Sucursal** | `id` UUID PK; `nombre`, `slug` únicos; `direccion`, `ciudad`, `telefono`, `whatsapp`, `mapsUrl`; `latitud` y `longitud` opcionales; `zonaHoraria`; `activo`; timestamps. Guarda El Alto y Sucre sin duplicar sus datos en componentes. |
| **HorarioSucursal** | `id`; `sucursalId` FK; `diaSemana` INT; `horaApertura` y `horaCierre` TIME; `cerrado` BOOLEAN. Único por `(sucursalId, diaSemana)`. |
| **Usuario** | `id`; `nombre`; `email` único y normalizado; `passwordHash`; `telefono`; `rol`; `estado`; `sucursalId` nullable; `ultimoAccesoEn`; timestamps. Todo vendedor debe tener sucursal; un administrador puede no tenerla. |
| **Sesion** | `id`; `usuarioId` FK; `tokenHash` único; `expiraEn`; `creadaEn`; `ultimoUsoEn`; datos opcionales de navegador. Permite cerrar sesiones y desactivar accesos inmediatamente. |
| **InvitacionUsuario** | `id`; `email`; `rol`; `sucursalId`; `tokenHash` único; `invitadoPorId` FK; `expiraEn`; `usadaEn`; `creadaEn`. Evita registro público de personal privilegiado. |
| **Categoria** | `id`; `nombre` y `slug` únicos; `descripcion` opcional; `imagenUrl`, `cloudinaryPublicId`, `imagenAlt`; `orden`; `activo`. Seed con las ocho categorías solicitadas. |
| **Producto** | `id`; `categoriaId` FK; `nombre`; `slug` único; `sku` único opcional; `descripcion`; `unidadMedida`; `precioMenor`; `precioMayor`; `cantidadMinimaMayor`; `activo`; `eliminadoEn`; timestamps. |
| **ProductoImagen** | `id`; `productoId` FK; `cloudinaryPublicId` único; `secureUrl`; `ancho`, `alto`; `formato`; `textoAlternativo`; `orden`; `esPrincipal`; timestamps. |
| **Inventario** | `id`; `productoId`; `sucursalId`; `stockActual`; `stockReservado`; `stockMinimo`; `actualizadoEn`. Único por `(productoId, sucursalId)`. |
| **Reserva** | `id`; `codigo` único; `sucursalId`; `vendedorId` opcional; `clienteNombre`, `clienteTelefono`; `estado`; `total`; `moneda`; `notas`; `motivoCancelacion`; `listaEn`, `completadaEn`, `canceladaEn`; timestamps. No requiere cuenta de cliente. |
| **ReservaItem** | `id`; `reservaId`; `productoId`; snapshots de `productoNombre`, `sku`, `cantidad`, `tipoPrecio`, `precioUnitario`, `cantidadMinimaMayor`, `subtotal`. |
| **Venta** | `id`; `codigo` único; `sucursalId`; `vendedorId`; `reservaId` único opcional; `origen`; `clienteNombre`, `clienteTelefono` opcionales; `metodoPago`; `total`; `moneda`; `pagadoYEntregadoEn`; `creadaEn`. Una reserva solo puede originar una venta. |
| **VentaItem** | `id`; `ventaId`; `productoId`; snapshots de `productoNombre`, `sku`, `cantidad`, `tipoPrecio`, `precioUnitario`, `subtotal`. |
| **MovimientoInventario** | `id`; `productoId`; `sucursalId`; `usuarioId` opcional; `reservaId` y `ventaId` opcionales; `tipo`; `deltaStock`; `deltaReservado`; valores anteriores y posteriores de ambos stocks; `motivo`; `creadaEn`. |
| **HistorialProducto** | `id`; `productoId`; `usuarioId`; `accion`; `antes` JSONB; `despues` JSONB; `creadaEn`. Registra creación, edición, precios, imágenes, activación y desactivación. |
| **ActividadUsuario** | `id`; `usuarioId` opcional; `sucursalId` opcional; `accion`; `entidadTipo`; `entidadId`; `detalle` JSONB; `creadaEn`. Auditoría general de accesos, reservas, ventas y administración. |
| **Notificacion** | `id`; `tipo`; `prioridad`; `titulo`; `mensaje`; `rolDestino`; `usuarioDestinoId` opcional; `sucursalId`, `productoId`, `reservaId` opcionales; `urlDestino`; `resueltaEn`; `creadaEn`. |
| **NotificacionLectura** | `notificacionId`; `usuarioId`; `leidaEn`. PK compuesta `(notificacionId, usuarioId)` para que cada administrador controle sus propias lecturas. |

### Relaciones principales

```text
Categoria 1 ─── N Producto 1 ─── N ProductoImagen
                         │
Sucursal 1 ─── N Inventario N ─── 1 Producto
    │                            │
    │                            ├── N ReservaItem
    │                            └── N VentaItem
    │
    ├── N Usuario ─── N Sesion
    │          │
    │          └── N Venta
    │
    ├── N Reserva 1 ─── N ReservaItem
    │          │
    │          └── 0..1 Venta 1 ─── N VentaItem
    │
    └── N Notificacion N ─── N Usuario
                    mediante NotificacionLectura
```

### Restricciones e índices imprescindibles

- `precioMenor >= 0`, `precioMayor >= 0` y `precioMayor <= precioMenor`.
- `cantidadMinimaMayor > 0`.
- Cantidades de artículos mayores que cero.
- `stockActual >= 0`.
- `stockReservado >= 0`.
- `stockReservado <= stockActual`.
- Índice único parcial para permitir una sola imagen principal por producto.
- Índice parcial para impedir alertas de stock duplicadas mientras exista una sin resolver.
- Índices para:
  - Productos por categoría y estado.
  - Inventario por sucursal.
  - Reservas por `(sucursalId, estado, creadaEn)`.
  - Ventas por sucursal, vendedor y fecha.
  - Movimientos por producto, sucursal y fecha.
  - Actividad por usuario y fecha.
  - Notificaciones por rol, sucursal y fecha.

Las alertas de stock se generan dentro del servicio de inventario. Al recuperarse el stock, la alerta activa se marca como resuelta; una caída posterior puede generar una nueva.

## 5. Contrato REST y códigos HTTP

### Respuestas uniformes

- Consultas y actualizaciones: `{ "data": ... }`.
- Listas: `{ "data": [...], "meta": { "pagina", "limite", "total" } }`.
- Errores: `{ "error": { "codigo", "mensaje", "detalles?" } }`.
- Respuestas `204`: sin cuerpo.

### Endpoints principales

| Recurso | Operaciones |
|---|---|
| `/categorias`, `/sucursales` | GET público. |
| `/productos` | GET público con búsqueda, categoría, paginación y sucursal opcional. |
| `/productos/[slug]` | GET público del detalle activo. |
| `/reservas` | POST público; valida cliente, sucursal y artículos; devuelve `201` con código y mensaje de WhatsApp. |
| `/reservas/[codigo]` | GET público de seguimiento mediante código de alta entropía. |
| `/auth/*` | Login, registro por invitación, logout y sesión actual. |
| `/vendedor/reservas` | Reservas exclusivamente de la sucursal del vendedor autenticado. |
| `/vendedor/reservas/[id]/estado` | Transiciones a lista, completada indirectamente mediante venta o cancelada. |
| `/vendedor/ventas` | GET de ventas propias/sucursal y POST para venta de mostrador o confirmación de reserva. |
| `/admin/productos` | GET y POST administrativos. |
| `/admin/productos/[id]` | GET, PATCH y DELETE lógico. |
| `/admin/inventario/[id]` | Ajuste de stock y stock mínimo con movimiento auditable. |
| `/admin/vendedores` | Gestión de vendedores; invitaciones separadas. |
| `/admin/sucursales` | Gestión de sucursales y horarios. |
| `/admin/notificaciones` | Listado, filtros y lectura. |
| `/admin/dashboard` | KPIs y series para gráficos. |
| `/admin/historial/*` | Historiales paginados y filtrables, sin endpoints de edición o eliminación. |

### Semántica de errores

- `200`: consulta o actualización correcta.
- `201`: reserva, venta, producto, invitación o recurso creado.
- `204`: logout, lectura de notificación o desactivación correcta.
- `400`: JSON inválido, datos incompletos o validación fallida.
- `401`: sesión ausente, expirada o credenciales incorrectas.
- `403`: rol insuficiente, sucursal incorrecta o invitación no autorizada.
- `404`: recurso inexistente o código de seguimiento no encontrado.
- `409`: duplicado, stock insuficiente o transición de estado incompatible.
- `429`: protección de login o creación pública de reservas si se habilita limitación.
- `500`: error genérico sin filtrar secretos ni trazas al cliente.

Ejemplo: una reserva cancelada no puede marcarse como lista ni convertirse en venta; esos intentos devuelven `409`, no `200`.

## 6. Identidad visual, componentes y SEO

### Sistema visual

Variables globales para:

- Aegean Sky `#1664B0`.
- Sandy Linen `#EFE8DE`.
- Scarlet Bikini `#D21624`.
- Blanco `#FFFFFF`.
- Acero Oscuro `#0F172A`.
- Verde WhatsApp `#16A34A`.

Todos los botones utilizarán `border-radius: 9999px` y elevación hover. Se respetará `prefers-reduced-motion`.

### Sidebar Curve Outside

- Sidebar fija en escritorio.
- El elemento activo tendrá un icono circular y dos recortes cóncavos exteriores construidos con SVG/CSS, no simples esquinas redondeadas.
- La posición activa se deriva de la ruta.
- En móvil se transformará en navegación compacta/drawer, sin forzar el recorte de escritorio.
- Navegación por teclado, `aria-current="page"` y foco visible.

### Landing

1. Hero a pantalla completa con `/images/hero-illimani.png`.
2. Buscador cápsula que navega a `/productos?q=...`.
3. Ocho Flip Cards, accesibles con teclado y táctiles, enlazando a `/productos?categoria=...`.
4. Nuestra Empresa con el texto oficial.
5. Carrusel mediante CSS scroll-snap, sin dependencia pesada.
6. Sucursales con mapa diferido, horarios, direcciones y WhatsApp.
7. Footer completo.

No se añadirán subtítulos explicativos bajo los títulos de sección, flechas decorativas genéricas ni referencias a herramientas de desarrollo.

### Animaciones

- Login/Register: `translateX`, `scale`, `opacity`, 700 ms y el `cubic-bezier` indicado.
- El formulario oculto quedará fuera del orden de tabulación.
- Éxito: arco SVG mediante `stroke-dasharray/stroke-dashoffset` y check con rebote.
- Progreso de reserva: transformaciones CSS, sin animar propiedades costosas de layout.

### Imágenes y módulos pesados

- Hero: `priority` y dimensiones definidas.
- Resto de imágenes: lazy loading nativo de `next/image`.
- Cloudinary habilitado mediante `remotePatterns`.
- Google Maps y gráficos: `next/dynamic` con fallback estable para evitar saltos de diseño.

### SEO

- `metadataBase` y metadata general en `layout.js`.
- `generateMetadata` en productos para título, descripción, canonical y Open Graph.
- `sitemap.js`: landing, catálogo y productos activos.
- `robots.js`: exclusión de APIs y áreas privadas.
- `not-found.js`: página 404 corporativa.
- JSON-LD `LocalBusiness` con sucursales, teléfonos, direcciones y horarios oficiales.
- `noindex` para login, paneles, reserva y rastreo.
- Las consultas de sitemap/productos se adaptarán a `cacheComponents` usando caché explícita o renderizado dinámico según corresponda.

### Comprobante

- Cabecera roja, fecha, tabla de cuatro columnas y franja inferior roja.
- `@media print` para ocultar navegación y botones.
- Botón **Imprimir / Guardar como PDF** mediante el diálogo nativo del navegador.
- Botón verde para WhatsApp dirigido al teléfono del cliente.
- Será un **comprobante interno**, no una factura fiscal boliviana, mientras no exista integración y validación con el SIAT.

## 7. Plan de ejecución

### Fase 1 — Base de datos, Prisma y APIs REST

1. Fijar versiones compatibles sin actualizar innecesariamente Next.js, React o Tailwind.
2. Configurar Neon, Prisma, variables de entorno y Cloudinary.
3. Crear esquema, migraciones, restricciones SQL, índices y seed.
4. Implementar cliente Prisma, respuestas API, validaciones y manejo uniforme de errores.
5. Implementar autenticación, sesiones, invitaciones y permisos por sucursal.
6. Construir servicios de productos, inventario, reservas, ventas y auditoría.
7. Implementar máquina de estados y transacciones:
   - Reserva.
   - Cancelación.
   - Venta directa.
   - Confirmación de reserva.
8. Generar notificaciones y resolver alertas de stock.
9. Publicar todos los endpoints públicos, de vendedor y administrador.
10. Probar los servicios con datos aislados, nunca sobre producción.

**Criterios de aceptación**

- Las ocho categorías y dos sucursales quedan registradas.
- El precio mayorista se calcula en el servidor.
- Dos peticiones simultáneas no pueden producir stock negativo.
- Cancelar libera exactamente el stock reservado.
- Confirmar una reserva crea una sola venta.
- Un vendedor no puede consultar otra sucursal.
- DELETE lógico devuelve `204`.
- Cada cambio genera su historial correspondiente.
- `npm run lint` y `npm run build` terminan correctamente.

### Fase 2 — Sistema visual, sidebar y landing

1. Configurar Poppins, colores, botones y estilos globales.
2. Crear logo SVG corporativo y navegación móvil.
3. Implementar sidebar Curve Outside accesible.
4. Construir Hero y buscador.
5. Crear las ocho Flip Cards.
6. Implementar Nuestra Empresa y carrusel de testimonios.
7. Implementar sucursales, mapas, horarios y contactos.
8. Crear Footer y página 404.
9. Configurar imágenes, lazy loading y módulos diferidos.
10. Añadir metadata, sitemap, robots y JSON-LD.

**Criterios de aceptación**

- Diseño funcional en móvil, tableta y escritorio.
- Navegación por teclado y reducción de movimiento.
- Hero sin salto de diseño y resto de imágenes diferidas.
- Las tarjetas enlazan a su categoría correspondiente.
- Direcciones, teléfono y horarios coinciden exactamente con los datos oficiales.
- No existen microtextos prohibidos, flechas genéricas ni referencias prohibidas.
- Sitemap, robots, 404 y JSON-LD son válidos.

### Fase 3 — Catálogo, carrito, reserva y rastreo

1. Construir catálogo paginado con búsqueda y filtros reflejados en la URL.
2. Añadir interruptor de visualización Por Menor/Por Mayor.
3. Crear tarjetas y detalle de producto con imágenes Cloudinary.
4. Implementar carrito con Context, Reducer y persistencia local.
5. Construir los tres pasos:
   - Revisión del carrito.
   - Cliente y sucursal.
   - Confirmación.
6. Recalcular precios por cantidad en cada paso.
7. Enviar la reserva a la API y tratar errores `400` y `409`.
8. Generar código y redirigir el estado actual a `/rastreo/[codigo]`.
9. Abrir WhatsApp con el mensaje completo; si el navegador bloquea la ventana emergente, mostrar un enlace directo.
10. Construir seguimiento con estados y sucursal de retiro.

**Criterios de aceptación**

- El carrito sobrevive a una recarga.
- El precio mayorista se aplica por producto según su mínimo.
- El servidor vuelve a validar disponibilidad al confirmar.
- WhatsApp usa `59163060056` y contiene productos, cantidades, totales, sucursal y código.
- La interfaz no afirma que el mensaje fue enviado ni que el pago fue realizado.
- El código permite consultar el estado sin crear una cuenta.
- No se expone información privada innecesaria en el rastreo.

### Fase 4 — Vendedor, administrador, comprobantes e historiales

1. Crear Login/Register animado y registro por invitación.
2. Proteger layouts y APIs por rol y sucursal.
3. Construir bandeja de reservas con búsqueda y filtros.
4. Implementar las tres acciones del vendedor y sus estados permitidos.
5. Añadir animación SVG de éxito.
6. Crear venta de mostrador con descuento transaccional de stock.
7. Construir comprobante imprimible/PDF y envío por WhatsApp.
8. Implementar campana y centro de notificaciones.
9. Crear dashboard con KPIs y gráficos diferidos.
10. Implementar CRUD de productos, imágenes, inventario, vendedores y sucursales.
11. Crear vistas de ventas, historial de productos/precios, movimientos y actividad.
12. Verificar auditoría completa y permisos cruzados.

**Criterios de aceptación**

- Solo los administradores gestionan productos, usuarios y sucursales.
- Los vendedores operan únicamente en su sucursal.
- Ninguna transición inválida modifica stock.
- El comprobante conserva precios históricos y tiene las cuatro columnas requeridas.
- La impresión no incluye navegación ni botones.
- Las alertas no se duplican mientras estén activas.
- Las lecturas de notificaciones son independientes por usuario.
- Toda acción importante queda asociada a usuario, fecha, sucursal y entidad.

## 8. Despliegue y datos oficiales del negocio

### Despliegue

- GitHub conectado a Vercel:
  - Pull Request → preview.
  - `master` → producción.
- Base de datos separada para desarrollo, pruebas y producción.
- `prisma generate` antes de `next build`.
- `prisma migrate deploy` como paso controlado con `DIRECT_URL`; nunca dentro de una función serverless.
- Secretos configurados en Vercel; solamente URL pública del sitio y nombre del cloud de Cloudinary podrán usar `NEXT_PUBLIC_`.

El costo cero está condicionado a las cuotas y condiciones vigentes de Neon, Cloudinary y Vercel. Antes de producción debe verificarse especialmente que el plan elegido de Vercel permita el uso comercial requerido.

### Datos oficiales del negocio

Estos valores son la fuente de verdad para todas las fases. No deben sustituirse por contenido genérico ni inventarse variantes.

#### Identidad y contacto

- **Nombre de la empresa:** AMERICANS FINEX
- **Moneda:** BOB (Bolivianos)
- **Teléfono y WhatsApp oficial:** 63060056
- **Enlace internacional de WhatsApp:** https://wa.me/59163060056

#### Texto oficial del Hero

- **Título:**
  > Comprometidos con cada proyecto, en cada rincón de Bolivia

- **Subtítulo:**
  > En AMERICANS FINEX encontrarás herramientas y materiales de construcción seleccionados para ofrecer rendimiento, confianza y respaldo en cada etapa de tu obra.

#### Texto oficial de “Nuestra Empresa”

El texto debe transcribirse literalmente, conservando sus párrafos y grafías:

> Construyendo confianza, impulsando proyectos
>
> En AMERCANS FINEX trabajamos para brindar soluciones confiables en herramientas, equipos y materiales de construcción para profesionales, empresas y familias que buscan calidad y respaldo en cada proyecto.
>
> Nuestra experiencia y compromiso nos permiten ofrecer una amplia variedad de productos seleccionados para satisfacer las necesidades del sector de la construcción, remodelación, ferretería e industria. Atendemos tanto ventas al por mayor como al por menor, garantizando productos de calidad, disponibilidad de stock y una atención cercana orientada a las necesidades de cada cliente.
>
> Creemos que cada obra representa una oportunidad para transformar espacios y generar progreso. Por ello, nos esforzamos en ser un aliado de confianza, proporcionando productos que contribuyan al éxito de proyectos de todos los tamaños.
>
> Con una visión enfocada en el crecimiento y el desarrollo del país, AMERCANS FINEX continúa fortaleciendo su presencia en Bolivia, ofreciendo soluciones eficientes, atención profesional y el respaldo necesario para construir con seguridad y confianza.

La grafía `AMERCANS FINEX` forma parte del texto oficial suministrado y no debe corregirse sin autorización expresa del negocio.

#### Sucursales y horarios oficiales

- **Horario general:**
  - Lunes a Viernes: 08:30 a 18:30.
  - Sábados: 08:30 a 16:00.
  - Domingos: cerrado.

- **Sucursal El Alto:**
  > Zona Villa Bolívar A, calle Marcelo Quiroga Santa Cruz Nro 100, El Alto – La Paz - Bolivia. Ventas por Mayor y Menor.

- **Sucursal Sucre:**
  > Adela Zamudio 72, Sucre - Bolivia. Ventas por Mayor y Menor.

Los enlaces de Google Maps se construirán a partir de estas direcciones oficiales mediante búsqueda codificada, sin inventar coordenadas.

#### Categorías oficiales

1. Mallas
2. Acero Galvanizado
3. Cadenas
4. Llantas
5. Mangueras
6. Combos
7. Discos
8. Hachas

#### Reservas

- La vigencia de las reservas no genera cancelación automática.
- La liberación del stock reservado se realiza manualmente por el vendedor desde su panel.

#### Contenido no definido en este plan

No deben inventarse nombres de clientes, testimonios, fotografías, productos, precios, SKU ni existencias. Ese contenido se incorporará únicamente con información y activos proporcionados por el negocio.

### Supuestos aprobados

- El precio mayorista se aplica por línea de producto.
- El comprobante es interno y no fiscal.
- El PDF se obtiene mediante la opción **Guardar como PDF** del navegador.
