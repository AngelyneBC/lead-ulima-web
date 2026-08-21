import 'dotenv/config';
import * as pg from 'pg';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL no configurada en .env');
  process.exit(1);
}

async function initializeSchema() {
  const client = new pg.Client({
    connectionString: DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('✅ Conectado a PostgreSQL');

    // Ejecutar SQL para crear todas las tablas
    const sql = `
      -- Tabla: team_members
      CREATE TABLE IF NOT EXISTS team_members (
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
      );

      -- Tabla: events
      CREATE TABLE IF NOT EXISTS events (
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
      );

      -- Tabla: pillars
      CREATE TABLE IF NOT EXISTS pillars (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        icon VARCHAR(100),
        "order" INTEGER DEFAULT 0,
        published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      -- Tabla: contact_info
      CREATE TABLE IF NOT EXISTS contact_info (
        id SERIAL PRIMARY KEY,
        type VARCHAR(50) NOT NULL,
        value VARCHAR(255) NOT NULL,
        icon VARCHAR(100),
        "order" INTEGER DEFAULT 0,
        published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      -- Tabla: social_links
      CREATE TABLE IF NOT EXISTS social_links (
        id SERIAL PRIMARY KEY,
        platform VARCHAR(50) NOT NULL,
        url TEXT NOT NULL,
        handle VARCHAR(255),
        icon VARCHAR(100),
        "order" INTEGER DEFAULT 0,
        published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      -- Tabla: faqs
      CREATE TABLE IF NOT EXISTS faqs (
        id SERIAL PRIMARY KEY,
        question VARCHAR(500) NOT NULL,
        answer TEXT NOT NULL,
        "order" INTEGER DEFAULT 0,
        published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      -- Tabla: page_content
      CREATE TABLE IF NOT EXISTS page_content (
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
      );

      -- Tabla: audit_logs
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        action VARCHAR(100) NOT NULL,
        table VARCHAR(100) NOT NULL,
        record_id INTEGER,
        changes JSON,
        ip_address VARCHAR(45),
        created_at TIMESTAMP DEFAULT NOW()
      );

      -- Tabla: contact_messages
      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );

      -- Compatibilidad para instalaciones antiguas
      ALTER TABLE team_members ADD COLUMN IF NOT EXISTS meta TEXT;
      ALTER TABLE team_members ADD COLUMN IF NOT EXISTS profile_url TEXT;
      ALTER TABLE team_members ALTER COLUMN image DROP NOT NULL;

      -- Crear índices para mejorar búsquedas
      CREATE INDEX IF NOT EXISTS idx_team_members_order ON team_members("order");
      CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
      CREATE INDEX IF NOT EXISTS idx_events_published ON events(published);
      CREATE INDEX IF NOT EXISTS idx_page_content_page ON page_content(page);
      CREATE INDEX IF NOT EXISTS idx_page_content_published ON page_content(published);
    `;

    await client.query(sql);
    console.log('✅ Schema creado exitosamente');

    // Verificar tablas creadas
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;

    const result = await client.query(tablesQuery);
    console.log('\n📊 Tablas creadas:');
    result.rows.forEach((row: { table_name: string }) => {
      console.log(`  ✓ ${row.table_name}`);
    });

    console.log('\n✅ Inicialización completada exitosamente');
  } catch (error) {
    console.error('❌ Error inicializando schema:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

initializeSchema();
