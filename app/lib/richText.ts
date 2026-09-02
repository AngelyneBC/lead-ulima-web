
export function formatRichText(raw: string): string {
  if (!raw) return ''

  const lines = raw.split('\n')
  const htmlLines: string[] = []
  let inList = false
  let inOrderedList = false

  const closeLists = () => {
    if (inList) {
      htmlLines.push('</ul>')
      inList = false
    }
    if (inOrderedList) {
      htmlLines.push('</ol>')
      inOrderedList = false
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

   
    const parseInline = (text: string) => {
      return text
       
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="blog-inline-link">$1</a>')
       
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/__([^_]+)__/g, '<strong>$1</strong>')
       
        .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
        .replace(/(^|[^_])_([^_]+)_/g, '$1<em>$2</em>')
       
        .replace(/~~([^~]+)~~/g, '<del>$1</del>')
       
        .replace(/`([^`]+)`/g, '<code class="blog-inline-code">$1</code>')
    }

    const trimmed = line.trim()

   
    if (!trimmed) {
      closeLists()
      htmlLines.push('<div class="blog-spacer"></div>')
      continue
    }

   
    if (/^---{1,}$/.test(trimmed)) {
      closeLists()
      htmlLines.push('<hr class="blog-divider" />')
      continue
    }

   
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/)
    if (headingMatch) {
      closeLists()
      const level = headingMatch[1].length
      const text = parseInline(headingMatch[2])
      htmlLines.push(`<h${level} class="blog-h${level}">${text}</h${level}>`)
      continue
    }

   
    if (line.startsWith('>')) {
      closeLists()
      const quoteText = parseInline(line.replace(/^>\s*/, ''))
      htmlLines.push(`<blockquote class="blog-quote">${quoteText}</blockquote>`)
      continue
    }

   
    const bulletMatch = line.match(/^(\*|-)\s+(.+)$/)
    if (bulletMatch) {
      if (inOrderedList) {
        htmlLines.push('</ol>')
        inOrderedList = false
      }
      if (!inList) {
        htmlLines.push('<ul class="blog-list">')
        inList = true
      }
      htmlLines.push(`<li>${parseInline(bulletMatch[2])}</li>`)
      continue
    }

   
    const numMatch = line.match(/^(\d+)\.\s+(.+)$/)
    if (numMatch) {
      if (inList) {
        htmlLines.push('</ul>')
        inList = false
      }
      if (!inOrderedList) {
        htmlLines.push('<ol class="blog-ordered-list">')
        inOrderedList = true
      }
      htmlLines.push(`<li>${parseInline(numMatch[2])}</li>`)
      continue
    }

   
    closeLists()
    htmlLines.push(`<p class="blog-p">${parseInline(line)}</p>`)
  }

  closeLists()
  return htmlLines.join('\n')
}
