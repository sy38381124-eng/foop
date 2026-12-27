import { useLanguage } from '../../i18n/context.js'
import { useState } from 'react'
import Dropzone from '../../components/Dropzone.jsx'
import Progress from '../../components/Progress.jsx'
import Note from '../../components/Note.jsx'
import Icon from '../../components/Icon.jsx'
import DownloadButton from '../../components/DownloadButton.jsx'
import { useJob } from '../../hooks/useJob.js'
import { formatBytes, baseName } from '../../lib/format.js'
import { stampPdf } from './helpers.js'
import { usePdfPageCount } from '../../hooks/usePdfPageCount.js'

export default function PdfStamp() {
  const { locale } = useLanguage()
  const [file, setFile] = useState(null)
  const [header, setHeader] = useState('')
  const [footer, setFooter] = useState('')
  const [batesPrefix, setBatesPrefix] = useState('')
  const [batesStart, setBatesStart] = useState(1)
  const [batesPadding, setBatesPadding] = useState(4)
  const [headerPosition, setHeaderPosition] = useState('top-center')
  const [footerPosition, setFooterPosition] = useState('bottom-center')
  const [fontSize, setFontSize] = useState(10)
  const { running, progress, error, result, run, reset } = useJob()
  const { pageCount } = usePdfPageCount(file)

  const pick = (files) => {
    setFile(files[0])
    reset()
  }
  const go = () =>
    run((p) =>
      stampPdf(
        file,
        { header, footer, batesPrefix, batesStart: Number(batesStart), batesPadding: Number(batesPadding), headerPosition, footerPosition, fontSize: Number(fontSize) },
        p,
      ).then((blob) => ({ blob, filename: `${baseName(file.name)}-stamped.pdf` })),
    )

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

          <div className="card p-4 space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{locale === 'zh' ? '页眉' : 'Header'}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '页眉文字' : 'Header text'}</span>
                <input className="field-input" placeholder={locale === 'zh' ? '例如：机密文件 — {date}' : 'e.g. Confidential — {date}'} value={header} onChange={(e) => setHeader(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '位置' : 'Position'}</span>
                <select className="field-input" value={headerPosition} onChange={(e) => setHeaderPosition(e.target.value)}>
                  <option value="top-center">{locale === 'zh' ? '顶部居中' : 'Top center'}</option>
                  <option value="top-left">{locale === 'zh' ? '顶部左侧' : 'Top left'}</option>
                  <option value="top-right">{locale === 'zh' ? '顶部右侧' : 'Top right'}</option>
                </select>
              </label>
            </div>

            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 pt-2">{locale === 'zh' ? '页脚' : 'Footer'}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '页脚文字' : 'Footer text'}</span>
                <input className="field-input" placeholder={locale === 'zh' ? '例如：第 {page} 页 / 共 {total} 页' : 'e.g. Page {page} of {total}'} value={footer} onChange={(e) => setFooter(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '位置' : 'Position'}</span>
                <select className="field-input" value={footerPosition} onChange={(e) => setFooterPosition(e.target.value)}>
                  <option value="bottom-center">{locale === 'zh' ? '底部居中' : 'Bottom center'}</option>
                  <option value="bottom-left">{locale === 'zh' ? '底部左侧' : 'Bottom left'}</option>
                  <option value="bottom-right">{locale === 'zh' ? '底部右侧' : 'Bottom right'}</option>
                  <option value="top-center">{locale === 'zh' ? '顶部居中' : 'Top center'}</option>
                  <option value="top-left">{locale === 'zh' ? '顶部左侧' : 'Top left'}</option>
                  <option value="top-right">{locale === 'zh' ? '顶部右侧' : 'Top right'}</option>
                </select>
              </label>
            </div>

            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 pt-2">{locale === 'zh' ? '贝茨编号 (Bates)' : 'Bates Numbering'}</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '前缀' : 'Prefix'}</span>
                <input className="field-input" placeholder={locale === 'zh' ? '例如：DOC-' : 'e.g. DOC-'} value={batesPrefix} onChange={(e) => setBatesPrefix(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '起始编号' : 'Start at'}</span>
                <input type="number" min="0" className="field-input" value={batesStart} onChange={(e) => setBatesStart(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '补零位数' : 'Zero-pad to'}</span>
                <input type="number" min="1" max="12" className="field-input" value={batesPadding} onChange={(e) => setBatesPadding(e.target.value)} />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '字号：' : 'Font size: '}{fontSize}pt</span>
                <input type="range" min="6" max="24" value={fontSize} onChange={(e) => setFontSize(e.target.value)} className="w-full accent-brand-600" />
              </label>
            </div>

            <Note type="info">
              {locale === 'zh' ? '占位符：{page} = 当前页码，{total} = 总页数，{date} = 今天日期 (YYYY-MM-DD)。' : "Tokens: {page} = page number, {total} = total pages, {date} = today's date (YYYY-MM-DD)."}
            </Note>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary" onClick={go} disabled={running}>
              <Icon name="hash" className="h-4 w-4" />
              {locale === 'zh' ? '添加印章/页眉页脚' : 'Stamp PDF'}
            </button>
            {result && <DownloadButton result={result} />}
          </div>
        </>
      )}

      {running && progress && <Progress value={progress.value} message={progress.message} />}
      {error && <Note type="error" title={locale === 'zh' ? '添加失败' : "Couldn't stamp the PDF"}>{error}</Note>}
    </div>
  )
}
