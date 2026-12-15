import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const migrations = [
  `CREATE TABLE IF NOT EXISTS team_members (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    image TEXT,
    bio TEXT,
    meta TEXT,
    profile_url TEXT,
    "order" INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image TEXT NOT NULL,
    date TIMESTAMP,
    location VARCHAR(255),
    category VARCHAR(100),
    "order" INTEGER DEFAULT 0,
    published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS pillars (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(100),
    "order" INTEGER DEFAULT 0,
    published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS contact_info (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    label VARCHAR(255) NOT NULL,
    value TEXT NOT NULL,
    "order" INTEGER DEFAULT 0,
    published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS social_links (
    id SERIAL PRIMARY KEY,
    platform VARCHAR(50) NOT NULL,
    url TEXT NOT NULL,
    handle VARCHAR(255),
    icon VARCHAR(100),
    "order" INTEGER DEFAULT 0,
    published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS faqs (
    id SERIAL PRIMARY KEY,
    question VARCHAR(500) NOT NULL,
    answer TEXT NOT NULL,
    "order" INTEGER DEFAULT 0,
    published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS page_content (
    id SERIAL PRIMARY KEY,
    page VARCHAR(100) NOT NULL,
    section VARCHAR(100) NOT NULL,
    title VARCHAR(255),
    subtitle VARCHAR(500),
    content TEXT,
    image TEXT,
    metadata JSON,
    published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    action VARCHAR(100) NOT NULL,
    "table" VARCHAR(100) NOT NULL,
    record_id INTEGER,
    changes JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS contact_messages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
  )`,

  // Equipo (página /nosotros): integrantes con su área y puesto
  `CREATE TABLE IF NOT EXISTS areas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS puestos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS integrantes (
    id SERIAL PRIMARY KEY,
    area_id INTEGER REFERENCES areas(id) ON DELETE SET NULL,
    puesto_id INTEGER REFERENCES puestos(id) ON DELETE SET NULL,
    nombres VARCHAR(255) NOT NULL,
    apellido VARCHAR(255),
    linkedin_url TEXT,
    foto_url TEXT,
    cita TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  )`,

  // Logos de alianzas (inicio)
  `CREATE TABLE IF NOT EXISTS alianzas (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    img TEXT
  )`,

  // Experiencias y comentarios moderados (página /experiencia)
  `CREATE TABLE IF NOT EXISTS experiencias (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(255) NOT NULL UNIQUE,
    titulo VARCHAR(255) NOT NULL,
    tipo VARCHAR(100),
    fecha DATE,
    resumen TEXT,
    contenido TEXT,
    imagen_principal TEXT,
    video_url TEXT,
    publicado BOOLEAN DEFAULT false,
    orden INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS comentarios (
    id SERIAL PRIMARY KEY,
    experiencia_id INTEGER NOT NULL REFERENCES experiencias(id) ON DELETE CASCADE,
    nombre VARCHAR(255) NOT NULL,
    contenido TEXT NOT NULL,
    aprobado BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
  )`,

  // Configuración del sitio (p. ej. key = 'postulacion' con fechas de convocatoria)
  `CREATE TABLE IF NOT EXISTS site_config (
    key VARCHAR(100) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW()
  )`,

  // Lista de espera de postulantes (ON CONFLICT (email) requiere el UNIQUE)
  `CREATE TABLE IF NOT EXISTS waitlist (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    carrera VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
  )`,

  `ALTER TABLE team_members ADD COLUMN IF NOT EXISTS meta TEXT`,
  `ALTER TABLE team_members ADD COLUMN IF NOT EXISTS profile_url TEXT`,
  `ALTER TABLE team_members ALTER COLUMN image DROP NOT NULL`,

  // Índices
  `CREATE INDEX IF NOT EXISTS idx_team_members_order ON team_members("order")`,
  `CREATE INDEX IF NOT EXISTS idx_events_category ON events(category)`,
  `CREATE INDEX IF NOT EXISTS idx_events_published ON events(published)`,
  `CREATE INDEX IF NOT EXISTS idx_page_content_page ON page_content(page)`,
  `CREATE INDEX IF NOT EXISTS idx_page_content_published ON page_content(published)`,
  `CREATE INDEX IF NOT EXISTS idx_experiencias_publicado_fecha ON experiencias(publicado, fecha DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_comentarios_experiencia ON comentarios(experiencia_id, aprobado)`,
];

async function runMigrations() {
  const client = await pool.connect();
  try {
    console.log('📡 Conectando a PostgreSQL...');
    
    for (const migration of migrations) {
      try {
        await client.query(migration);
      } catch (error: unknown) {
        if (error instanceof Error && !error.message.includes('already exists')) {
          throw error;
        }
      }
    }

    console.log('✅ Todas las tablas creadas/verificadas');
    return true;
  } catch (error: unknown) {
    console.error('❌ Error en migración:', error);
    return false;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations().then((success) => {
  process.exit(success ? 0 : 1);
});
