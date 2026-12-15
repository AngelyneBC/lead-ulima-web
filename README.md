# LEAD At ULima — Sitio web

Sitio oficial del capítulo estudiantil **LEAD At ULima** (Universidad de Lima). Presenta al capítulo, sus pilares, eventos, equipo y experiencias. También gestiona las postulaciones e incluye un panel de administración para editar el contenido.

## Stack

| Capa | Tecnología |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org/) (App Router) + React 19 |
| Lenguaje | TypeScript (modo `strict`) |
| Estilos | CSS plano (`app/styles/App.css`, `Admin.css`, `index.css`) |
| Base de datos | PostgreSQL (Neon) vía `pg` |
| Caché | `node-cache` en memoria (TTL 5 min) |
| Eventos | Calendario de [Luma](https://luma.com) leído como feed ICS (`ical.js`) |
| Correo | [Resend](https://resend.com) para notificaciones de contacto y comentarios |
| Iconos | `react-icons` |

## Requisitos

- Node.js 20 o superior (probado con Node 24)
- Una base de datos PostgreSQL (el proyecto usa Neon)

## Puesta en marcha

```bash
npm install
cp .env.example .env      # completa las variables (ver abajo)
npm run migrate           # crea las tablas base
npm run dev               # http://localhost:3000
```

### Variables de entorno

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Cadena de conexión de PostgreSQL. Si apunta a `neon.tech` se activa SSL automáticamente. |
| `RESEND_API_KEY` | Envío de correos. Si falta, los mensajes y comentarios se guardan igual, pero no se envía la notificación. |
| `CONTACT_EMAIL` | Correo que recibe las notificaciones (por defecto `lead.at.ulima@gmail.com`). |
| `ADMIN_ACCESS_KEY` | Clave de acceso completo al panel `/admin` y a las rutas `/api/admin/*`. |
| `MARKETING_KEY` | Segunda clave aceptada por las rutas de administración (para el equipo de marketing). |
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio (metadatos SEO y enlaces en los correos). Por defecto `https://leadulima.com`. |

> Nunca subas el archivo `.env` al repositorio (ya está en `.gitignore`).

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (falla si hay errores de TypeScript) |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm run migrate` | Ejecuta `scripts/migrate.ts`: crea todas las tablas e índices si no existen (se puede correr varias veces sin problema) |
| `npx tsx scripts/seed-defaults.ts` | Carga contenido inicial de ejemplo (pilares, eventos, FAQs, etc.) |
| `npm run assets:download` | Descarga a `public/assets/figma` los assets de Figma referenciados en el código |

## Estructura

```
app/
├── page.tsx                 # Inicio (hero, misión/visión, pilares, eventos, alianzas)
├── nosotros/                # Equipo
├── pilares/                 # Pilares del capítulo
├── eventos/                 # Eventos sincronizados desde Luma
├── experiencia/             # Experiencias de miembros (+ detalle en [slug])
├── postular/                # Convocatoria: abierta / cerrada / próximamente + lista de espera
├── contacto/                # Formulario de contacto
├── admin/                   # Panel de administración (protegido por clave)
├── api/
│   ├── public/*             # Endpoints de lectura y formularios públicos
│   ├── admin/*              # CRUD protegido con withAuth (Bearer token)
│   └── luma-events/         # Parsea el ICS de Luma y extrae portadas (revalida cada hora)
├── components/              # Header, shell, animaciones de scroll, cursor, etc.
├── lib/                     # db, auth, caché, consultas, lógica de postulación
├── data/figmaNodes.ts       # Rutas y metadatos de navegación
└── styles/                  # Hojas de estilo globales
public/assets/               # Imágenes (Figma, mascota, etc.)
scripts/                     # Migración, seed y descarga de assets
```

El alias `@/*` apunta a `app/*`.

## Funcionamiento

### Contenido dinámico
Las páginas públicas consumen `/api/public/*`, que leen de PostgreSQL y guardan en caché los resultados durante 5 minutos (`app/lib/cache.ts`). Las rutas de administración invalidan esa caché cuando se edita algo.

### Eventos (Luma)
`/api/luma-events` descarga el calendario ICS de Luma, normaliza título, ubicación y fecha, y obtiene la imagen de portada de cada evento. La página `/eventos` separa los eventos próximos de los ya realizados. En el inicio, cada tarjeta de "Eventos 2026" muestra la fecha del próximo evento relacionado (o de la última edición).

### Postulaciones
El estado de la convocatoria se lee de la tabla `site_config` (clave `postulacion`) en `app/lib/postulacion.ts`. Si hay fechas `open_at` y `close_at`, el estado (`open`, `closed` o `coming_soon`) se calcula solo. Cuando la convocatoria no está abierta, el sitio muestra un formulario de lista de espera (tabla `waitlist`).

### Panel de administración
`/admin` pide una clave (`ADMIN_ACCESS_KEY` o `MARKETING_KEY`), la guarda en `localStorage` y la envía como `Authorization: Bearer <clave>`. Desde ahí se gestionan el equipo, los eventos, los pilares, las FAQs, la información de contacto, las redes y los mensajes. `/admin/experiencias` sirve para moderar las experiencias y los comentarios.

## Base de datos

`npm run migrate` crea todas las tablas que usa el sitio:

| Tabla | Uso |
| --- | --- |
| `team_members`, `events`, `pillars`, `faqs`, `contact_info`, `social_links`, `page_content` | Contenido editable desde `/admin` |
| `contact_messages` | Mensajes del formulario de contacto |
| `audit_logs` | Registro de cambios |
| `integrantes`, `areas`, `puestos` | Equipo mostrado en `/nosotros` |
| `alianzas` | Logos de alianzas en el inicio |
| `experiencias`, `comentarios` | Experiencias y comentarios moderados en `/experiencia` |
| `site_config` | Configuración del sitio (clave `postulacion` con estado y fechas de la convocatoria) |
| `waitlist` | Lista de espera de postulantes (correo único) |

Todas las sentencias usan `CREATE TABLE IF NOT EXISTS`, así que correr la migración sobre una base que ya tiene datos no borra ni modifica nada.

## Notas para mantenimiento

- `app/styles/App.css` supera las 10 000 líneas y redefine varios selectores más de una vez (por ejemplo `.mission-flow-section`). Cuando un estilo no se aplica como esperas, revisa si hay una regla posterior que lo sobrescribe.
