import { getPoolConnection } from './db';

export async function getIntegrantes() {
  const client = await getPoolConnection();
  try {
    const result = await client.query(`
      SELECT
        i.id,
        i.area_id,
        i.puesto_id,
        TRIM(COALESCE(i.nombres, '')) AS nombres,
        TRIM(COALESCE(i.apellido, '')) AS apellido,
        i.linkedin_url,
        i.foto_url,
        i.cita,
        COALESCE(a.nombre, '') AS area_nombre,
        COALESCE(p.nombre, '') AS puesto_nombre
      FROM integrantes i
      LEFT JOIN areas a ON i.area_id = a.id
      LEFT JOIN puestos p ON i.puesto_id = p.id
      ORDER BY i.puesto_id ASC, i.area_id ASC, i.id ASC
    `);
    return result.rows;
  } finally {
    client.release();
  }
}


type TeamMemberInput = {
  name?: string;
  role?: string;
  image?: string | null;
  bio?: string | null;
  meta?: string | null;
  profile_url?: string | null;
  order?: number;
};

type EventInput = {
  title?: string;
  description?: string | null;
  image?: string | null;
  date?: string | null;
  location?: string | null;
  category?: string | null;
};

type PillarInput = {
  title?: string;
  description?: string | null;
  icon?: string | null;
};

type FAQInput = {
  question?: string;
  answer?: string | null;
};

type SocialLinkInput = {
  platform?: string;
  url?: string;
  handle?: string | null;
  icon?: string | null;
  order?: number;
  published?: boolean;
};

type ContactInfoInput = {
  type?: string;
  value?: string;
  icon?: string | null;
  order?: number;
  published?: boolean;
};

export async function getTeamMembers() {
  const client = await getPoolConnection();
  try {
    const result = await client.query('SELECT * FROM team_members ORDER BY "order" ASC');
    return result.rows;
  } finally {
    client.release();
  }
}

export async function createTeamMember(data: TeamMemberInput) {
  const client = await getPoolConnection();
  try {
    const result = await client.query(
      `INSERT INTO team_members (name, role, image, bio, meta, profile_url, "order", created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [
        data.name,
        data.role,
        data.image || '',
        data.bio || null,
        data.meta || null,
        data.profile_url || null,
        data.order || 0,
      ]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function updateTeamMember(id: number, data: Partial<TeamMemberInput>) {
  const client = await getPoolConnection();
  try {
    const fields = Object.keys(data).map((key, i) => `"${key}"=$${i + 1}`);
    const values = Object.values(data) as Array<string | number | boolean | null | undefined>;

    const result = await client.query(
      `UPDATE team_members SET ${fields.join(', ')}, updated_at=NOW() WHERE id=$${fields.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function deleteTeamMember(id: number) {
  const client = await getPoolConnection();
  try {
    await client.query('DELETE FROM team_members WHERE id=$1', [id]);
    return true;
  } finally {
    client.release();
  }
}

export async function getEvents() {
  const client = await getPoolConnection();
  try {
    const result = await client.query('SELECT * FROM events WHERE published=true ORDER BY date DESC');
    return result.rows;
  } finally {
    client.release();
  }
}

export async function createEvent(data: EventInput) {
  const client = await getPoolConnection();
  try {
    const result = await client.query(
      `INSERT INTO events (title, description, image, date, location, category, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING *`,
      [data.title, data.description, data.image, data.date, data.location, data.category]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function updateEvent(id: number, data: Partial<EventInput>) {
  const client = await getPoolConnection();
  try {
    const fields = Object.keys(data).map((key, i) => `"${key}"=$${i + 1}`);
    const values = Object.values(data) as Array<string | number | boolean | null | undefined>;

    const result = await client.query(
      `UPDATE events SET ${fields.join(', ')}, updated_at=NOW() WHERE id=$${fields.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function deleteEvent(id: number) {
  const client = await getPoolConnection();
  try {
    await client.query('DELETE FROM events WHERE id=$1', [id]);
    return true;
  } finally {
    client.release();
  }
}

export async function getPillars() {
  const client = await getPoolConnection();
  try {
    const result = await client.query('SELECT * FROM pillars WHERE published=true ORDER BY "order" ASC');
    return result.rows;
  } finally {
    client.release();
  }
}

export async function createPillar(data: PillarInput) {
  const client = await getPoolConnection();
  try {
    const result = await client.query(
      `INSERT INTO pillars (title, description, icon, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING *`,
      [data.title, data.description, data.icon]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function updatePillar(id: number, data: Partial<PillarInput>) {
  const client = await getPoolConnection();
  try {
    const fields = Object.keys(data).map((key, i) => `"${key}"=$${i + 1}`);
    const values = Object.values(data) as Array<string | number | boolean | null | undefined>;

    const result = await client.query(
      `UPDATE pillars SET ${fields.join(', ')}, updated_at=NOW() WHERE id=$${fields.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function deletePillar(id: number) {
  const client = await getPoolConnection();
  try {
    await client.query('DELETE FROM pillars WHERE id=$1', [id]);
    return true;
  } finally {
    client.release();
  }
}

export async function getFAQs() {
  const client = await getPoolConnection();
  try {
    const result = await client.query('SELECT * FROM faqs WHERE published=true ORDER BY "order" ASC');
    return result.rows;
  } finally {
    client.release();
  }
}

export async function createFAQ(data: FAQInput) {
  const client = await getPoolConnection();
  try {
    const result = await client.query(
      `INSERT INTO faqs (question, answer, created_at, updated_at)
       VALUES ($1, $2, NOW(), NOW())
       RETURNING *`,
      [data.question, data.answer]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function updateFAQ(id: number, data: Partial<FAQInput>) {
  const client = await getPoolConnection();
  try {
    const fields = Object.keys(data).map((key, i) => `"${key}"=$${i + 1}`);
    const values = Object.values(data) as Array<string | number | boolean | null | undefined>;

    const result = await client.query(
      `UPDATE faqs SET ${fields.join(', ')}, updated_at=NOW() WHERE id=$${fields.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function deleteFAQ(id: number) {
  const client = await getPoolConnection();
  try {
    await client.query('DELETE FROM faqs WHERE id=$1', [id]);
    return true;
  } finally {
    client.release();
  }
}

export async function getSocialLinks() {
  const client = await getPoolConnection();
  try {
    const result = await client.query('SELECT * FROM social_links WHERE published=true ORDER BY "order" ASC');
    return result.rows;
  } finally {
    client.release();
  }
}

export async function createSocialLink(data: SocialLinkInput) {
  const client = await getPoolConnection();
  try {
    const result = await client.query(
      `INSERT INTO social_links (platform, url, handle, icon, "order", published, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING *`,
      [
        data.platform,
        data.url,
        data.handle || null,
        data.icon || null,
        data.order || 0,
        data.published ?? true,
      ]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function updateSocialLink(id: number, data: Partial<SocialLinkInput>) {
  const client = await getPoolConnection();
  try {
    const fields = Object.keys(data).map((key, i) => `"${key}"=$${i + 1}`);
    if (fields.length === 0) return null;
    const values = Object.values(data) as Array<string | number | boolean | null | undefined>;

    const result = await client.query(
      `UPDATE social_links SET ${fields.join(', ')}, updated_at=NOW() WHERE id=$${fields.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function deleteSocialLink(id: number) {
  const client = await getPoolConnection();
  try {
    await client.query('DELETE FROM social_links WHERE id=$1', [id]);
    return true;
  } finally {
    client.release();
  }
}

export async function createContactMessage(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const client = await getPoolConnection();
  try {
    const result = await client.query(
      `INSERT INTO contact_messages (name, email, subject, message, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING *`,
      [data.name, data.email, data.subject, data.message]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function getContactMessages() {
  const client = await getPoolConnection();
  try {
    const result = await client.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    return result.rows;
  } finally {
    client.release();
  }
}

export async function deleteContactMessage(id: number) {
  const client = await getPoolConnection();
  try {
    await client.query('DELETE FROM contact_messages WHERE id=$1', [id]);
    return true;
  } finally {
    client.release();
  }
}

export async function getContactInfo() {
  const client = await getPoolConnection();
  try {
    const result = await client.query('SELECT * FROM contact_info WHERE published=true ORDER BY "order" ASC');
    return result.rows;
  } finally {
    client.release();
  }
}

export async function createContactInfo(data: ContactInfoInput) {
  const client = await getPoolConnection();
  try {
    const result = await client.query(
      `INSERT INTO contact_info (type, value, icon, "order", published, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [
        data.type,
        data.value,
        data.icon || null,
        data.order || 0,
        data.published ?? true,
      ]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function updateContactInfo(id: number, data: Partial<ContactInfoInput>) {
  const client = await getPoolConnection();
  try {
    const fields = Object.keys(data).map((key, i) => `"${key}"=$${i + 1}`);
    if (fields.length === 0) return null;
    const values = Object.values(data) as Array<string | number | boolean | null | undefined>;

    const result = await client.query(
      `UPDATE contact_info SET ${fields.join(', ')}, updated_at=NOW() WHERE id=$${fields.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function deleteContactInfo(id: number) {
  const client = await getPoolConnection();
  try {
    await client.query('DELETE FROM contact_info WHERE id=$1', [id]);
    return true;
  } finally {
    client.release();
  }
}

export async function getAlianzas() {
  const client = await getPoolConnection();
  try {
    const result = await client.query('SELECT id, title, img FROM alianzas ORDER BY id ASC');
    return result.rows;
  } finally {
    client.release();
  }
}
