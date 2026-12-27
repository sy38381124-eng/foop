import { useLanguage } from '../i18n/context.js'
import Icon from './Icon.jsx'
import { downloadBlob } from '../lib/download.js'
import { formatBytes } from '../lib/format.js'

export default function DownloadButton({ result, label, className = '' }) {
  const { locale } = useLanguage()
  if (!result) return null
  const { blob, filename } = result
  return (
    <button
      type="button"
      onClick={() => downloadBlob(blob, filename, blob.type)}
      className={'btn-primary ' + className}
    >
      <Icon name="download" className="h-4 w-4" />
      {label || (locale === 'zh' ? `下载 ${filename}` : `Download ${filename}`)}
      {blob?.size != null && (
        <span className="opacity-80">({formatBytes(blob.size)})</span>
      )}
    </button>
  )
}

export function DownloadAll({ results }) {
  if (!results?.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {results.map((r, i) => (
        <DownloadButton key={i} result={r} label={r.filename} className="btn-secondary" />
      ))}
    </div>
  )
}