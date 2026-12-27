import { useEffect } from 'react'
import { useLanguage } from '../i18n/context.js'

const SITE = 'https://foop.de5.net'
const DEFAULT_TITLE_ZH = 'Foop 文档坞 — 免费本地 PDF 与图片处理工具箱（免上传、离线可用）'
const DEFAULT_DESC_ZH =
  '免费开源的在线 PDF 与图片处理工具，全部在浏览器本地运行：合并、拆分、压缩、格式转换、PDF 编辑、抠图、放大、OCR 文字识别。绝不上传文件，保护隐私，断网可用。'
const DEFAULT_TITLE_EN = 'Foop 文档坞 — Private PDF & Image Tools, 100% in Your Browser'
const DEFAULT_DESC_EN =
  'Free, open-source PDF & image tools that run 100% in your browser — merge, split, compress, convert, edit, and sign. No uploads, no sign-up, fully private and offline.'

function setAttr(selector, attr, value) {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

export function useSeo(op) {
  const { t, locale } = useLanguage()

  useEffect(() => {
    const isZh = locale === 'zh'
    const opName = op ? (isZh ? t(`${op.id}.name`, op.name) : op.name) : ''
    const opDesc = op ? (isZh ? t(`${op.id}.description`, op.description) : op.description) : ''

    const title = op
      ? `${opName} — Foop 文档坞`
      : (isZh ? DEFAULT_TITLE_ZH : DEFAULT_TITLE_EN)
    const description = op
      ? (isZh
          ? `${opDesc} 完全在浏览器本地运行，无需上传文件，安全私密、离线可用。`
          : `${opDesc} Runs 100% in your browser — no uploads, no sign-up, fully private.`)
      : (isZh ? DEFAULT_DESC_ZH : DEFAULT_DESC_EN)
    const url = op ? `${SITE}/${op.id}` : `${SITE}/`

    document.title = title
    setAttr('meta[name="description"]', 'content', description)
    setAttr('link[rel="canonical"]', 'href', url)
    setAttr('meta[property="og:title"]', 'content', title)
    setAttr('meta[property="og:description"]', 'content', description)
    setAttr('meta[property="og:url"]', 'content', url)
    setAttr('meta[name="twitter:title"]', 'content', title)
    setAttr('meta[name="twitter:description"]', 'content', description)
  }, [op, t, locale])
}