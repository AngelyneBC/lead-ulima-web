import 'dotenv/config';
import { Pool } from 'pg';

async function seedDefaults() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();

  try {
    const teamCountResult = await client.query('SELECT COUNT(*)::int AS c FROM team_members');
    const teamCount = teamCountResult.rows[0].c as number;

    if (teamCount === 0) {
      await client.query(`
        INSERT INTO team_members (name, role, meta, profile_url, "order", created_at, updated_at)
        VALUES
          ('Carol Berropsi', 'PRESIDENTA', 'Texto', 'https://www.linkedin.com/', 1, NOW(), NOW()),
          ('Nombre y apellido', 'VICEPRESIDENTE', 'Texto', 'https://www.linkedin.com/', 2, NOW(), NOW()),
          ('Nombre y apellido', 'COORDINADORA DE CHIEF OF STAFF', 'Texto', 'https://www.linkedin.com/', 3, NOW(), NOW()),
          ('Nombre y apellido', 'COORDINADORA DE MARKETING', 'Texto', 'https://www.linkedin.com/', 4, NOW(), NOW()),
          ('Nombre y Apellido', 'COORDINADORA DE TREASURE AND FUNDRAISING', 'Texto', 'https://www.linkedin.com/', 5, NOW(), NOW())
      `);
    }

    const defaultSocialLinks = [
      { platform: 'Linktree', url: 'https://linktr.ee/lead.at.ulima', handle: 'Todos nuestros enlaces', icon: 'link', order: 1 },
      { platform: 'Instagram', url: 'https://www.instagram.com/lead.at.ulima/', handle: '@lead.at.ulima', icon: 'instagram', order: 2 },
      { platform: 'LinkedIn', url: 'https://www.linkedin.com/company/lead-at-ulimaa/posts/?feedView=all', handle: 'LEAD at Ulima', icon: 'linkedin', order: 3 },
      { platform: 'TikTok', url: 'https://www.tiktok.com/@lead.at.ulima', handle: '@lead.at.ulima', icon: 'tiktok', order: 4 },
    ];

    for (const social of defaultSocialLinks) {
      const result = await client.query(
        `UPDATE social_links
         SET url=$1, handle=$2, icon=$3, "order"=$4, published=true, updated_at=NOW()
         WHERE LOWER(platform)=LOWER($5)
         RETURNING id`,
        [social.url, social.handle, social.icon, social.order, social.platform]
      );
      if (result.rowCount === 0) {
        await client.query(
          `INSERT INTO social_links (platform, url, handle, icon, "order", published, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())`,
          [social.platform, social.url, social.handle, social.icon, social.order]
        );
      }
    }
    await client.query(`DELETE FROM social_links WHERE LOWER(platform) = 'facebook'`);

    const defaultContactInfo = [
      { type: 'email', value: 'lead.at.ulima@gmail.com', icon: 'email', order: 1 },
      { type: 'telefono', value: '+51 987 654 321', icon: 'phone', order: 2 },
      { type: 'ubicacion', value: 'Universidad de Lima, Surco, Lima', icon: 'location', order: 3 },
    ];

    for (const item of defaultContactInfo) {
      const result = await client.query(
        `UPDATE contact_info
         SET value=$1, icon=$2, "order"=$3, published=true, updated_at=NOW()
         WHERE LOWER(type)=LOWER($4)
         RETURNING id`,
        [item.value, item.icon, item.order, item.type]
      );
      if (result.rowCount === 0) {
        await client.query(
          `INSERT INTO contact_info (type, value, icon, "order", published, created_at, updated_at)
           VALUES ($1, $2, $3, $4, true, NOW(), NOW())`,
          [item.type, item.value, item.icon, item.order]
        );
      }
    }

    const defaultPillars = [
      ['LEAD Academia', 'Espacio enfocado en desarrollar habilidades profesionales y tecnológicas a través de clases prácticas, talleres y actividades que permitan experimentar al participante.', 'lightbulb', 1],
      ['Liderazgo', 'Permitimos que los participantes desarrollen habilidades para ser líderes en las áreas de su interés mediante talleres, mentorías, charlas y eventos didácticos de networking.', 'people', 2],
      ['Excelencia Femenina', 'Promovemos la participación y liderazgo de las mujeres en espacios académicos, profesionales y de toma de decisiones, fomentando la igualdad de oportunidades.', 'rocket', 3],
    ];
    for (const pillar of defaultPillars) {
      const result = await client.query(
        `UPDATE pillars
         SET description=$1, icon=$2, "order"=$3, published=true, updated_at=NOW()
         WHERE LOWER(title)=LOWER($4)
         RETURNING id`,
        [pillar[1], pillar[2], pillar[3], pillar[0]]
      );
      if (result.rowCount === 0) {
        await client.query(
          `INSERT INTO pillars (title, description, icon, "order", published, created_at, updated_at)
           VALUES ($1, $2, $3, $4, true, NOW(), NOW())`,
          pillar
        );
      }
    }

    const eventsCount = (await client.query('SELECT COUNT(*)::int AS c FROM events')).rows[0].c as number;
    if (eventsCount === 0) {
      await client.query(`
        INSERT INTO events (title, description, image, date, location, category, "order", published, created_at, updated_at)
        VALUES
          ('Summit de Liderazgo 2024', 'El evento mas grande del ano con speakers internacionales y talleres de liderazgo.', '/assets/figma/f325413f-7c0a-4ea3-8f7b-4dbfe550b4fc.jpg', NOW() + INTERVAL '20 day', 'Auditorio Principal, Ulima', 'Conferencia', 1, true, NOW(), NOW()),
          ('Workshop: Design Thinking', 'Aprende metodologias de innovacion para resolver problemas complejos.', '/assets/figma/2d8cc7fd-cbc5-4fb2-9991-ad150e7c3b35.jpg', NOW() + INTERVAL '30 day', 'Sala de Innovacion, Pabellon A', 'Taller', 2, true, NOW(), NOW()),
          ('Networking Night', 'Conecta con profesionales y alumni de LEAD en un ambiente informal.', '/assets/figma/13919421-be46-4add-85db-81cd3331e891.jpg', NOW() - INTERVAL '15 day', 'Cafeteria Central', 'Networking', 3, true, NOW(), NOW())
      `);
    }

    const faqsCount = (await client.query('SELECT COUNT(*)::int AS c FROM faqs')).rows[0].c as number;
    if (faqsCount === 0) {
      await client.query(`
        INSERT INTO faqs (question, answer, "order", published, created_at, updated_at)
        VALUES
          ('¿Como puedo unirme a LEAD?', 'Puedes postular a traves del formulario de postulacion en nuestra pagina principal durante nuestro proceso de convocatoria.', 1, true, NOW(), NOW()),
          ('¿Cuando son las convocatorias?', 'Realizamos convocatorias dos veces al ano: al inicio de cada semestre academico.', 2, true, NOW(), NOW()),
          ('¿Tienen algun costo los eventos?', 'La mayoria de eventos son gratuitos para miembros de LEAD. Algunos eventos especiales pueden tener un costo simbolico.', 3, true, NOW(), NOW())
      `);
    }

    console.log('Seed completado');
  } finally {
    client.release();
    await pool.end();
  }
}

seedDefaults().catch((error) => {
  console.error('Error en seed:', error);
  process.exit(1);
});
