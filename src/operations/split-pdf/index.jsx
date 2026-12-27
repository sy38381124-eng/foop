import { useLanguage } from '../../i18n/context.js'
import { useState, useMemo } from 'react'
import Dropzone from '../../components/Dropzone.jsx'
import Progress from '../../components/Progress.jsx'
import Note from '../../components/Note.jsx'
import Icon from '../../components/Icon.jsx'
import ResultGallery from '../../components/ResultGallery.jsx'
import { useJob } from '../../hooks/useJob.js'
import { formatBytes, baseName, parsePageRanges } from '../../lib/format.js'
import { splitPdf } from './helpers.js'
import { usePdfPageCount } from '../../hooks/usePdfPageCount.js'

export default function SplitPdf() {
  const { locale } = useLanguage()
  const [file, setFile] = useState(null)
  const [mode, setMode] = useState('explode')
  const [ranges, setRanges] = useState('')
  const [sizeMb, setSizeMb] = useState(5)
  const [everyN, setEveryN] = useState(2)
  const { running, progress, error, result, run, reset } = useJob()
  const { pageCount } = usePdfPageCount(file)

  // Validate the ranges input as the user types, using the same parser the
  // job itself uses, so an invalid range is caught before "Split PDF" runs
  // instead of failing partway through the job.
  const rangeError = useMemo(() => {
    if (mode !== 'ranges' || !ranges.trim() || pageCount == null) return null
    const groups = ranges.split(',').map((s) => s.trim()).filter(Boolean)
    for (const g of groups) {
      try {
        const pages = parsePageRanges(g, pageCount)
        if (!pages.length) return `"${g}" has no valid pages (document has ${pageCount}).`
      } catch (err) {
        return err.message
      }
    }
    return null
  }, [mode, ranges, pageCount])

  const pick = (files) => {
    setFile(files[0])
    reset()
  }
  const go = () => run((p) => splitPdf(file, { mode, ranges, sizeMb, everyN }, p))

  return (
    <div className="space-y-6">
      <Dropzone onFiles={pick} accept="application/pdf,.pdf" multiple={false} label="Drop a PDF here or click to browse" icon="fileText" />

      {file && (
        <>
          <div className="card flex items-center gap-3 p-3">
            <Icon name="fileText" className="h-5 w-5 text-brand-600" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{file.name}</span>
           <span className="text-xs text-slate-400">{formatBytes(file.size)}{pageCount != null && (locale === 'zh' ? ` · 共 ${pageCount} 页` : ` · ${pageCount} page${pageCount === 1 ? '' : 's'}`)}</span>
          </div>

          <div className="card space-y-4 p-4">
            <fieldset className="space-y-2">
              <legend className="field-label mb-1">{locale === 'zh' ? '拆分方式' : 'Mode'}</legend>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="mode" checked={mode === 'explode'} onChange={() => setMode('explode')} />
                {locale === 'zh' ? '逐页拆分 — 每页导出为一个单独 PDF' : 'Explode — one PDF per page'}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="mode" checked={mode === 'ranges'} onChange={() => setMode('ranges')} />
                {locale === 'zh' ? '按页码范围 — 每个范围导出为一个 PDF' : 'Page ranges — one PDF per range'}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="mode" checked={mode === 'size'} onChange={() => setMode('size')} />
                {locale === 'zh' ? '按体积上限 — 控制每个 PDF 不超过指定大小' : 'By size — pack pages so each PDF stays under a target'}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="mode" checked={mode === 'everyN'} onChange={() => setMode('everyN')} />
                {locale === 'zh' ? '按固定页数 — 每 N 页拆分为一个文件' : 'Every N pages — fixed-size chunks'}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="mode" checked={mode === 'bookmarks'} onChange={() => setMode('bookmarks')} />
                {locale === 'zh' ? '按书签章节 — 每个一级书签拆为一个 PDF' : 'By bookmarks — one PDF per top-level bookmark (chapter)'}
              </label>
            </fieldset>
            {mode === 'everyN' && (
              <label className="block space-y-1">
                <span className="field-label">{locale === 'zh' ? '每个文件页数' : 'Pages per file'}</span>
                <input
                  className="field-input"
                  type="number"
                  min="1"
                  step="1"
                  value={everyN}
                  onChange={(e) => setEveryN(e.target.value)}
                />
                {pageCount != null && Number(everyN) >= 1 && (
                  <span className="text-xs text-slate-500">
                    {locale === 'zh' ? `共 ${pageCount} 页 → 将生成 ${Math.ceil(pageCount / Number(everyN))} 个文件（最后一个文件可能不足该页数）。` : `${pageCount} pages → ${Math.ceil(pageCount / Number(everyN))} file${Math.ceil(pageCount / Number(everyN)) === 1 ? '' : 's'} (last one may be smaller).`}
                  </span>
                )}
              </label>
            )}
            {mode === 'size' && (
              <label className="block space-y-1">
                <span className="field-label">{locale === 'zh' ? '每个文件目标大小 (MB)' : 'Target size per file (MB)'}</span>
                <input
                  className="field-input"
                  type="number"
                  min="0.05"
                  step="0.5"
                  value={sizeMb}
                  onChange={(e) => setSizeMb(e.target.value)}
                />
                <span className="text-xs text-slate-500">{locale === 'zh' ? '尽力拆分：若单页本身超过目标大小，该页将单独成文件（文件名带 -oversize 标记）。' : 'Best-effort: a single page larger than the target becomes its own file (marked -oversize).'}</span>
              </label>
            )}
            {mode === 'bookmarks' && (
              <p className="text-xs text-slate-500">{locale === 'zh' ? '按一级书签边界进行拆分；若 PDF 不含书签会给出提示。' : 'Splits at each top-level bookmark. A PDF with no bookmarks reports a clear message.'}</p>
            )}
            {mode === 'ranges' && (
              <label className="block space-y-1">
                <span className="field-label">{locale === 'zh' ? '页码范围（多组用英文逗号分隔）' : 'Ranges (comma-separated groups)'}</span>
                <input
                  className="field-input"
                  placeholder={locale === 'zh' ? '例如：1-3, 4-6, 7' : 'e.g. 1-3, 4-6, 7'}
                  value={ranges}
                  onChange={(e) => setRanges(e.target.value)}
                  aria-invalid={!!rangeError}
                />
                <span className="text-xs text-slate-500">{locale === 'zh' ? '每组页码范围将输出为一个独立的 PDF 文件。' : 'Each group becomes a separate output file.'}</span>
                {rangeError && <span className="block text-xs text-red-600 dark:text-red-400">{rangeError}</span>}
              </label>
            )}
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={go}
            disabled={running || (mode === 'ranges' && (!ranges.trim() || !!rangeError)) || (mode === 'size' && !(Number(sizeMb) > 0))}
          >
            <Icon name="scissors" className="h-4 w-4" />
            {locale === 'zh' ? '拆分 PDF' : 'Split PDF'}
          </button>
        </>
      )}

      {running && progress && <Progress value={progress.value} message={progress.message} />}
      {error && <Note type="error" title={locale === 'zh' ? '拆分失败' : 'Split failed'}>{error}</Note>}
      {result && !running && <ResultGallery results={result} preview={false} zipName={`${baseName(file?.name || 'split')}-split.zip`} />}
    </div>
  )
}
