import { NextResponse } from 'next/server'
import ICAL from 'ical.js'

/**
 * Route segment cache config.
 * `revalidate: 3600` → Next.js caches this route's response for 1 hour.
 * NOTE: Do NOT combine with `dynamic = 'force-dynamic'` — that overrides and
 * disables the cache entirely.
 */
export const revalidate = 3600

const LUMA_ICS_URL =
  'https://api.luma.com/ics/get?entity=calendar&id=cal-d7uAiHEeC12fm6I'

/**
 * Fetches the clean event cover image (gallery artwork) from a Luma event page.
 * Prioritizes event.cover_url (clean artwork without text/RSVP watermarks)
 * and falls back to og:image meta tag if needed.
 * Cached for 1 hour alongside the rest of the feed.
 */
async function fetchLumaCoverImage(eventUrl: string): Promise<string | null> {
  try {
    const res = await fetch(eventUrl, {
      next: { revalidate: 3600 },
      headers: { 'User-Agent': 'LeadUlima/1.0' },
    })
    if (!res.ok) return null
    const html = await res.text()

    // 1. Try extracting clean event artwork from __NEXT_DATA__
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
        // continue to meta fallback
      }
    }

    // 2. Fallback to og:image meta tag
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
      // Data-cache revalidation: the upstream fetch is cached for 1 hour
      // independently of how many requests hit this route.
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

    // Parse the iCalendar feed with ical.js
    const jcal = ICAL.parse(icsText)
    const comp = new ICAL.Component(jcal)
    const vevents = comp.getAllSubcomponents('vevent')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const events = vevents.map((vevent: any) => {
      const ev = new ICAL.Event(vevent)

      // uid → id
      const id: string = ev.uid ?? String(Math.random())

      // summary → title
      const title: string = ev.summary?.trim() || 'Sin título'

      // description — strip Luma boilerplate lines and address blocks
      // (description often just duplicates what's already in location)
      const rawDesc: string | null = ev.description ?? null
      const description: string | null = rawDesc
        ? rawDesc
            .replace(/<[^>]+>/g, '')                              // strip HTML
            .replace(/Get up-to-date information at:[^\n]*/i, '') // strip Luma promo
            .replace(/Hosted by [^\n]*/i, '')                     // strip "Hosted by"
            .replace(/Address:[\s\S]*?(\n\n|$)/i, '')            // strip Address block
            .trim() || null
        : null

      // location — translate English place names to Spanish
      const rawLocation: string | null =
        typeof ev.location === 'string' && ev.location.trim()
          ? ev.location.trim()
          : null
      const location: string | null = rawLocation
        ? rawLocation
            .replace(/University of Lima/gi, 'Universidad de Lima')
            .replace(/\bPeru\b/g, 'Perú')
            .replace(/Urbanización,\s*/i, '')   // remove redundant "Urbanización,"
            .replace(/\s{2,}/g, ' ')             // collapse extra spaces
            .trim()
        : null

      // dtstart → ISO string
      let date: string | null = null
      try {
        const dtstart = ev.startDate
        if (dtstart) date = dtstart.toJSDate().toISOString()
      } catch {
        date = null
      }

      // url — try the explicit URL property first, then fall back to
      // extracting the luma.com link from the description (Luma often
      // embeds it there instead of publishing a standalone URL property).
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

    // Sort ascending by date (events without a date sink to the bottom)
    events.sort((a: { date: string | null }, b: { date: string | null }) => {
      if (!a.date) return 1
      if (!b.date) return -1
      return new Date(a.date).getTime() - new Date(b.date).getTime()
    })

    // Fetch og:image cover for each event in parallel (all cached 1 h)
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
