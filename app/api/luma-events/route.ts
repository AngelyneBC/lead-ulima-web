import { NextResponse } from 'next/server'
import ICAL from 'ical.js'


export const revalidate = 3600

const LUMA_ICS_URL =
  'https://api.luma.com/ics/get?entity=calendar&id=cal-d7uAiHEeC12fm6I'


async function fetchLumaCoverImage(eventUrl: string): Promise<string | null> {
  try {
    const res = await fetch(eventUrl, {
      next: { revalidate: 3600 },
      headers: { 'User-Agent': 'LeadUlima/1.0' },
    })
    if (!res.ok) return null
    const html = await res.text()

   
    const nextDataMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
    if (nextDataMatch) {
      try {
        const json = JSON.parse(nextDataMatch[1])
        const rawCover =
          json.props?.pageProps?.initialData?.data?.event?.cover_url ??
          json.props?.pageProps?.initialData?.event?.cover_url
        if (typeof rawCover === 'string' && rawCover.startsWith('http')) {
          return rawCover
        }
      } catch {
        // JSON de __NEXT_DATA__ inválido: se intenta con og:image abajo
      }
    }

   
    const match =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)
    return match ? match[1] : null
  } catch {
    return null
  }
}

export async function GET() {
  try {
    const res = await fetch(LUMA_ICS_URL, {
     
     
      next: { revalidate: 3600 },
      headers: { 'User-Agent': 'LeadUlima/1.0' },
    })

    if (!res.ok) {
      return NextResponse.json(
        { error: `Failed to fetch ICS: ${res.status}` },
        { status: 502 }
      )
    }

    const icsText = await res.text()

   
    const jcal = ICAL.parse(icsText)
    const comp = new ICAL.Component(jcal)
    const vevents = comp.getAllSubcomponents('vevent')

   
    const events = vevents.map((vevent: any) => {
      const ev = new ICAL.Event(vevent)

     
      const id: string = ev.uid ?? String(Math.random())

     
      const title: string = ev.summary?.trim() || 'Sin título'

     
     
      const rawDesc: string | null = ev.description ?? null
      const description: string | null = rawDesc
        ? rawDesc
            .replace(/<[^>]+>/g, '')                             
            .replace(/Get up-to-date information at:[^\n]*/i, '')
            .replace(/Hosted by [^\n]*/i, '')                    
            .replace(/Address:[\s\S]*?(\n\n|$)/i, '')           
            .trim() || null
        : null

     
      const rawLocation: string | null =
        typeof ev.location === 'string' && ev.location.trim()
          ? ev.location.trim()
          : null
      const location: string | null = rawLocation
        ? rawLocation
            .replace(/University of Lima/gi, 'Universidad de Lima')
            .replace(/\bPeru\b/g, 'Perú')
            .replace(/Urbanización,\s*/i, '')  
            .replace(/\s{2,}/g, ' ')            
            .trim()
        : null

     
      let date: string | null = null
      try {
        const dtstart = ev.startDate
        if (dtstart) date = dtstart.toJSDate().toISOString()
      } catch {
        date = null
      }

     
     
     
      let url: string | null = null
      try {
        const urlProp = vevent.getFirstPropertyValue('url')
        if (urlProp) url = String(urlProp).trim()
      } catch {
        url = null
      }
      if (!url && rawDesc) {
        const lumaMatch = rawDesc.match(/https?:\/\/(?:lu\.ma|luma\.com)\/[\w-]+/)
        if (lumaMatch) url = lumaMatch[0]
      }

      return { id, title, description, location, date, url }
    })

   
    events.sort((a: { date: string | null }, b: { date: string | null }) => {
      if (!a.date) return 1
      if (!b.date) return -1
      return new Date(a.date).getTime() - new Date(b.date).getTime()
    })

   
    const eventsWithImages = await Promise.all(
      events.map(async (ev) => {
        const coverImage = ev.url ? await fetchLumaCoverImage(ev.url) : null
        return { ...ev, coverImage }
      })
    )

    return NextResponse.json(eventsWithImages)
  } catch (err) {
    console.error('[luma-events] Error parsing ICS feed:', err)
    return NextResponse.json(
      { error: 'Internal server error while parsing Luma feed' },
      { status: 500 }
    )
  }
}
