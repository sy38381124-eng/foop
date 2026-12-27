#!/usr/bin/env node

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const opsDir = path.join(root, 'src', 'operations')

const SITE = 'https://foop.de5.net'
const SITE_NAME = 'Foop 文档坞'
const DEFAULT_DESC =
  '免费开源的在线 PDF 与图片处理工具，全部在浏览器本地运行：合并、拆分、压缩、格式转换、PDF 编辑、抠图、放大、OCR 文字识别。绝不上传文件，保护隐私，断网可用。'

const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escAttr = (s) => escText(s).replace(/"/g, '&quot;')

async function loadZh() {
  const zhPath = path.join(root, 'src', 'i18n', 'zh.js')
  if (!existsSync(zhPath)) return {}
  const mod = await import(pathToFileURL(zhPath).href)
  return mod.default || mod
}

async function loadOps(zh) {
  const ops = []
  for (const entry of readdirSync(opsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const metaPath = path.join(opsDir, entry.name, 'meta.js')
    if (!existsSync(metaPath)) continue
    const mod = await import(pathToFileURL(metaPath).href)
    const m = mod.default || mod
    const id = m.id || entry.name
    ops.push({
      id,
      name: zh[`${id}.name`] || m.name,
      description: zh[`${id}.description`] || m.description || '',
      order: m.order ?? 100,
    })
  }
  return ops.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}

function swapTag(html, idSubstr, newTag) {
  const esc = idSubstr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`<(?:meta|link)\\b[^>]*${esc}[^>]*>`, 'i')
  if (!re.test(html)) {
    console.warn(`  prerender: could not find tag for ${idSubstr}`)
    return html
  }
  return html.replace(re, newTag)
}

function injectRoot(html, block) {
  const re = /<div id="root">\s*<\/div>/i
  if (!re.test(html)) throw new Error('prerender: <div id="root"></div> not found in dist/index.html')
  return html.replace(re, `<div id="root">${block}</div>`)
}

const WRAP = (inner) =>
  `<main style="max-width:760px;margin:0 auto;padding:2.5rem 1.5rem;font-family:system-ui,-apple-system,sans-serif;line-height:1.6">${inner}</main>`

function toolBlock(op, ops) {
  const links = ops.map((o) => `<li><a href="/${o.id}">${escText(o.name)}</a></li>`).join('')
  return WRAP(
    `<h1>${escText(op.name)}</h1>` +
      `<p>${escText(op.description)}</p>` +
      `<p>${SITE_NAME} 全部功能均在你的浏览器本地运行，文件绝不上传至任何服务器——无需注册、保护隐私、离线可用。</p>` +
      `<p><a href="/">← 查看 ${SITE_NAME} 全部工具</a></p>` +
      `<nav aria-label="全部工具"><h2>全部工具</h2><ul>${links}</ul></nav>`,
  )
}

function homeBlock(ops) {
  const links = ops
    .map((o) => `<li><a href="/${o.id}">${escText(o.name)}</a> — ${escText(o.description)}</li>`)
    .join('')
  return WRAP(
    `<h1>${SITE_NAME} — 本地 PDF 与图片处理工具箱</h1>` +
      `<p>${escText(DEFAULT_DESC)}</p>` +
      `<nav aria-label="全部工具"><h2>全部工具</h2><ul>${links}</ul></nav>`,
  )
}

function toolPage(template, op, ops) {
  const title = `${op.name} — ${SITE_NAME}`
  const description = `${op.description} 完全在浏览器本地运行，无需上传文件，安全私密、离线可用。`
  const url = `${SITE}/${op.id}`
  let html = template
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escText(title)}</title>`)
  html = swapTag(html, 'name="description"', `<meta name="description" content="${escAttr(description)}" />`)
  html = swapTag(html, 'rel="canonical"', `<link rel="canonical" href="${escAttr(url)}" />`)
  html = swapTag(html, 'property="og:title"', `<meta property="og:title" content="${escAttr(title)}" />`)
  html = swapTag(html, 'property="og:description"', `<meta property="og:description" content="${escAttr(description)}" />`)
  html = swapTag(html, 'property="og:url"', `<meta property="og:url" content="${escAttr(url)}" />`)
  html = swapTag(html, 'name="twitter:title"', `<meta name="twitter:title" content="${escAttr(title)}" />`)
  html = swapTag(html, 'name="twitter:description"', `<meta name="twitter:description" content="${escAttr(description)}" />`)
  html = injectRoot(html, toolBlock(op, ops))
  return html
}

function sitemap(ops) {
  const urls = ['/', '/ideology-zh.html', ...ops.map((o) => `/${o.id}`)]
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n') +
    `\n</urlset>\n`
  )
}

const indexPath = path.join(dist, 'index.html')
if (!existsSync(indexPath)) {
  console.error('prerender: dist/index.html not found — run `vite build` first.')
  process.exit(1)
}

const template = readFileSync(indexPath, 'utf-8')
const zh = await loadZh()
const ops = await loadOps(zh)

let count = 0
for (const op of ops) {
  const dir = path.join(dist, op.id)
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, 'index.html'), toolPage(template, op, ops))
  count++
}

writeFileSync(indexPath, injectRoot(template, homeBlock(ops)))
writeFileSync(path.join(dist, 'sitemap.xml'), sitemap(ops))

console.log(`✅ prerendered ${count} tool pages + home + sitemap.xml (${ops.length + 1} URLs)`)