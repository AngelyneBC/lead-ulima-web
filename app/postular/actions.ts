'use server'

import { getPoolConnection } from '@/lib/db'

export type WaitlistActionResult = { success: true } | { success: false; error: string }

export async function joinWaitlist(formData: FormData): Promise<WaitlistActionResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const carrera = String(formData.get('carrera') ?? '').trim()
  if (!/^\S+@\S+\.\S+$/.test(email)) return { success: false, error: 'Ingresa un correo electrónico válido.' }

  const client = await getPoolConnection()
  try {
    await client.query(`INSERT INTO waitlist (email, carrera, created_at) VALUES ($1, $2, NOW()) ON CONFLICT (email) DO NOTHING`, [email, carrera || null])
    return { success: true }
  } catch (error) {
    console.error('No se pudo registrar la waitlist:', error)
    return { success: false, error: 'No pudimos guardar tus datos. Inténtalo nuevamente.' }
  } finally {
    client.release()
  }
}
