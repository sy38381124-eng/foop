import { useLanguage } from '../../i18n/context.js'
import { useState, useMemo } from 'react'
import Dropzone from '../../components/Dropzone.jsx'
import Progress from '../../components/Progress.jsx'
import Note from '../../components/Note.jsx'
import Icon from '../../components/Icon.jsx'
import ResultGallery from '../../components/ResultGallery.jsx'
import { useJob } from '../../hooks/useJob.js'
import { formatBytes, parsePageRanges } from '../../lib/format.js'
import { pdfToImages } from './helpers.js'
import { usePdfPageCount } from '../../hooks/usePdfPageCount.js'

export default function PdfToImages() {
  const { locale } = useLanguage()
  const [file, setFile] = useState(null)
  const [format, setFormat] = useState('png')
  const [scale, setScale] = useState(2)
  const [range, setRange] = useState('')
  const [transparent, setTransparent] = useState(false)
  const { running, progress, error, result, run, reset, slow, cancel } = useJob()
  const { pageCount } = usePdfPageCount(file)

  // Range is optional here — empty means "all pages" and is valid. Only
  // validate (and only show an error) once the user has typed something.
  const rangeError = useMemo(() => {
    if (!range.trim() || pageCount == null) return null
    const groups = range.split(',').map((s) => s.trim()).filter(Boolean)
    for (const g of groups) {
      try {
        const pages = parsePageRanges(g, pageCount)
        if (!pages.length) return `"${g}" has no valid pages (document has ${pageCount}).`
      } catch (err) {
        return err.message
      }
    }
    return null
  }, [range, pageCount])

  const pick = (files) => {
    setFile(files[0])
    reset()
  }

  const convert = () =>
    run((onProgress) => pdfToImages(file, { format, scale: Number(scale), range, transparent }, onProgress))

  return (
    <div className="space-y-6">
      <Dropzone onFiles={pick} accept="application/pdf,.pdf" multiple={false} label="Drop a PDF here or click to browse" hint="One PDF at a time" icon="fileText" />

      {file && (
        <>
          <div className="card flex items-center gap-3 p-3">
            <Icon name="fileText" className="h-5 w-5 text-brand-600" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{file.name}</span>
            <span className="text-xs text-slate-400">{formatBytes(file.size)}{pageCount != null && (locale === 'zh' ? ` · 共 ${pageCount} 页` : ` · ${pageCount} page${pageCount === 1 ? '' : 's'}`)}</span>
          </div>

          <div className="card p-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '图片格式' : 'Format'}</span>
                <select className="field-input" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="png">{locale === 'zh' ? 'PNG（无损）' : 'PNG (lossless)'}</option>
                  <option value="jpeg">{locale === 'zh' ? 'JPEG（体积更小）' : 'JPEG (smaller)'}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '清晰度 / DPI' : 'Quality / DPI'}</span>
                <select className="field-input" value={scale} onChange={(e) => setScale(e.target.value)}>
                  <option value={1}>{locale === 'zh' ? '屏幕清晰度 (72 dpi)' : 'Screen (72 dpi)'}</option>
                  <option value={2}>{locale === 'zh' ? '高清 (144 dpi)' : 'High (144 dpi)'}</option>
                  <option value={3}>{locale === 'zh' ? '打印级 (216 dpi)' : 'Print (216 dpi)'}</option>
                  <option value={4}>{locale === 'zh' ? '最高画质 (288 dpi)' : 'Max (288 dpi)'}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '页码范围（可选）' : 'Pages (optional)'}</span>
                <input
                  className="field-input"
                  placeholder={locale === 'zh' ? '例如：1-3,5' : 'e.g. 1-3,5'}
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  aria-invalid={!!rangeError}
                />
                {rangeError && <span className="block text-xs text-red-600 dark:text-red-400">{rangeError}</span>}
              </label>
            </div>

            {/* JPEG has no alpha channel, so the option is only meaningful for PNG. */}
            {format === 'png' && (
              <label className="mt-4 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} />
                {locale === 'zh' ? '透明背景（保留未绘制区域的透明通道）' : 'Transparent background (keep unpainted areas see-through)'}
              </label>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button type="button" className="btn-primary" onClick={convert} disabled={running || !!rangeError}>
              <Icon name="image" className="h-4 w-4" />
              {locale === 'zh' ? '转换为图片' : 'Convert to images'}
            </button>
            {running && slow && (
              <button type="button" onClick={cancel}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500 bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 hover:border-red-600 transition-colors">
                <Icon name="x" className="h-4 w-4" />
                {locale === 'zh' ? '取消' : 'Cancel'}
              </button>
            )}
          </div>
        </>
      )}

      {running && progress && <Progress value={progress.value} message={progress.message} />}
      {error && <Note type="error" title={locale === 'zh' ? '转换失败' : 'Couldn’t convert this PDF'}>{error}</Note>}
      {result && !running && <ResultGallery results={result} zipName={`${file?.name?.replace(/\.pdf$/i, '') || 'pages'}-images.zip`} />}
    </div>
  )
}
