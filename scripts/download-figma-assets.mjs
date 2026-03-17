import fs from 'node:fs/promises'
import path from 'node:path'
import { createWriteStream } from 'node:fs'
import https from 'node:https'

const workspaceRoot = process.cwd()
const outputDir = path.join(workspaceRoot, 'public', 'assets', 'figma')
const manifestPath = path.join(outputDir, 'manifest.json')

const defaultSources = [path.join(workspaceRoot, 'src')]
const extraSources = process.argv.slice(2)
const sourceDirs = [...defaultSources, ...extraSources]

const urlRegex = /https:\/\/www\.figma\.com\/api\/mcp\/asset\/[a-f0-9-]+/gi
const textExt = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.css',
  '.scss',
  '.json',
  '.md',
  '.txt',
  '.xml',
  '.html',
])

const contentTypeExt = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
  'application/octet-stream': '.bin',
}

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath)
    return true
  } catch {
    return false
  }
}

async function collectFiles(dirPath, bucket) {
  if (!(await pathExists(dirPath))) return

  const entries = await fs.readdir(dirPath, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name)
    if (entry.isDirectory()) {
      await collectFiles(fullPath, bucket)
      continue
    }

    const ext = path.extname(entry.name).toLowerCase()
    if (!textExt.has(ext)) continue
    bucket.push(fullPath)
  }
}

async function collectUrls() {
  const files = []
  for (const source of sourceDirs) {
    await collectFiles(source, files)
  }

  const urls = new Set()
  for (const filePath of files) {
    const raw = await fs.readFile(filePath, 'utf8')
    const matches = raw.match(urlRegex)
    if (!matches) continue
    for (const url of matches) {
      urls.add(url)
    }
  }

  return Array.from(urls)
}

function downloadFile(url, outputBase) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      if (res.statusCode && [301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume()
        downloadFile(res.headers.location, outputBase).then(resolve).catch(reject)
        return
      }

      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} on ${url}`))
        return
      }

      const type = (res.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
      const ext = contentTypeExt[type] || '.png'
      const outputPath = `${outputBase}${ext}`
      const writeStream = createWriteStream(outputPath)

      res.pipe(writeStream)
      writeStream.on('finish', () => {
        writeStream.close()
        resolve({ outputPath, contentType: type || 'unknown' })
      })
      writeStream.on('error', reject)
    })

    req.on('error', reject)
    req.setTimeout(30000, () => {
      req.destroy(new Error(`Timeout downloading ${url}`))
    })
  })
}

async function run() {
  await fs.mkdir(outputDir, { recursive: true })

  const urls = await collectUrls()
  console.log(`Found ${urls.length} Figma asset URLs`)

  const manifest = {}

  for (const url of urls) {
    const assetId = url.split('/').pop()
    const baseName = path.join(outputDir, assetId)

    try {
      const { outputPath, contentType } = await downloadFile(url, baseName)
      const relativePath = path.relative(path.join(workspaceRoot, 'public'), outputPath).replace(/\\/g, '/')
      manifest[url] = `/${relativePath}`
      console.log(`Downloaded ${assetId} (${contentType}) -> /${relativePath}`)
    } catch (error) {
      console.error(`Failed ${assetId}: ${error.message}`)
    }
  }

  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8')
  console.log(`Manifest written: ${manifestPath}`)
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
