import { useLanguage } from '../i18n/context.js'
import { useRef, useState, useCallback, useId } from 'react'
import Icon from './Icon.jsx'
import Note from './Note.jsx'
import { cx, formatBytes } from '../lib/format.js'
import { useExtensionFile } from '../hooks/useExtensionFile.js'
import { useFileDrop } from '../hooks/useFileDrop.js'
import { usePasteFiles } from '../hooks/usePasteFiles.js'
import { useSharedFile } from '../lib/share.js'

const LARGE_FILE_BYTES = 100 * 1024 * 1024 // ~100 MB
const asArray = (value) => (value == null ? [] : Array.isArray(value) ? value : [value])

const ZH_LABELS = {
  'Drop files here or click to browse': '将文件拖到此处，或点击选择文件',
  'Drop a file here or click to browse': '将文件拖到此处，或点击选择文件',
  'Drop an image here or click to browse': '将图片拖到此处，或点击选择文件',
  'Drop images here or click to browse': '将图片拖到此处，或点击选择文件',
  'Drop multiple images here or click to browse': '将多张图片拖到此处，或点击选择文件',
  'Drop one or more images here or click to browse': '将一张或多张图片拖到此处，或点击选择文件',
  'Drop a PDF here or click to browse': '将 PDF 拖到此处，或点击选择文件',
  'Drop PDFs here or click to browse': '将多个 PDF 拖到此处，或点击选择文件',
  'Drop multiple PDFs here or click to browse': '将多个 PDF 拖到此处，或点击选择文件',
  'Drop a fillable PDF form here or click to browse': '将可填写的 PDF 表单拖到此处，或点击选择文件',
  'Drop a protected PDF here or click to browse': '将受密码保护的 PDF 拖到此处，或点击选择文件',
  'Drop a CSV file here or click to browse': '将 CSV 文件拖到此处，或点击选择文件',
  'Drop an EPUB, TXT, or HTML file here or click to browse': '将 EPUB、TXT 或 HTML 文件拖到此处，或点击选择文件',
  'Drop a .pptx file here or click to browse': '将 .pptx 文件拖到此处，或点击选择文件',
  'Drop a .docx file here or click to browse': '将 .docx 文件拖到此处，或点击选择文件',
}

const ZH_HINTS = {
  'JPEG, PNG, WebP, or AVIF': '支持 JPEG、PNG、WebP 或 AVIF',
  'JPEG, PNG, or WebP': '支持 JPEG、PNG 或 WebP',
  'JPEG, PNG, WebP, or another browser-supported image': '支持 JPEG、PNG、WebP 或浏览器支持的其他图片格式',
  'JPEG, PNG, WebP, GIF, BMP — reorder them below after adding': '支持 JPEG、PNG、WebP、GIF、BMP — 添加后可在下方拖动排序',
  'Comma, semicolon, or tab delimited': '支持逗号、分号或制表符分隔',
  'Everything is processed locally in your browser': '所有内容均在你的浏览器本地处理',
  'Then add text, drawings, highlights, shapes, images, or white-out': '可添加文字、涂鸦、高亮、形状、图片或白色遮盖',
  'Images embedded in the PDF will be extracted': '将提取 PDF 中嵌入的所有图片',
  'SHA-256 is calculated locally in your browser': 'SHA-256 校验值在浏览器本地计算',
  'A filled or signed form can still be re-filled until it is flattened': '未展平前，已填写或签名的表单仍可被再次修改',
  'Add 2–20 images. Their order determines the GIF animation sequence.': '添加 2～20 张图片，排列顺序即为 GIF 动画播放顺序。',
  'Add two or more PDFs, then drag to reorder': '添加两个或更多 PDF，然后拖动调整顺序',
  'Add two or more PDFs, then drag to set the order': '添加两个或更多 PDF，然后拖动设置顺序',
  'Select multiple PDF files to process them together.': '选择多个 PDF 文件进行批量处理。',
  'One PDF at a time': '每次处理一个 PDF',
  'PowerPoint Presentation': 'PowerPoint 演示文稿',
  'The PDF stays in your browser and is never uploaded': 'PDF 始终留在你的浏览器中，绝不会上传',
  'PDFs can carry scripts, hidden attachments and metadata you did not intend to share': 'PDF 可能包含脚本、隐藏附件以及你不想泄露的元数据',
  'Add two or more files to create a ZIP': '添加两个或更多文件以创建 ZIP 压缩包',
  'JPEG, PNG, WebP, or AVIF — hide faces, names or account numbers before sharing a screenshot':
    '支持 JPEG、PNG、WebP 或 AVIF — 分享截图前隐藏人脸、姓名或账号信息',
  'JPEG, PNG, WebP, or AVIF — one image or a whole batch, all getting the same mark':
    '支持 JPEG、PNG、WebP 或 AVIF — 单张或批量添加相同水印',
}

export default function Dropzone({
  onFiles,
  files,
  accept,
  multiple = true,
  label = 'Drop files here or click to browse',
  hint,
  className,
}) {
  const { t, locale } = useLanguage()
  const displayLabel = locale === 'zh' ? (ZH_LABELS[label] || label) : label
  const displayHint = locale === 'zh' && hint ? (ZH_HINTS[hint] || hint) : hint
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [picked, setPicked] = useState([])
  const id = useId()

  const selected = files === undefined ? picked : asArray(files)
  const oversized = selected.filter((f) => f && f.size > LARGE_FILE_BYTES)

  const handleFiles = useCallback(
    (fileList) => {
      const files = Array.from(fileList || [])
      if (!files.length) return
      const chosen = multiple ? files : [files[0]]
      setPicked(chosen)
      onFiles(chosen)
    },
    [onFiles, multiple],
  )

  useSharedFile(handleFiles)

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      setDragging(false)
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles],
  )

  const open = () => inputRef.current?.click()
  const onWindowFileDrop = useCallback((file) => handleFiles([file]), [handleFiles])
  useFileDrop(onWindowFileDrop)
  const unavailable = useExtensionFile(onWindowFileDrop)
  usePasteFiles(handleFiles, accept)

  return (
    <>
      {unavailable && !picked.length && (
        <Note
          type="warning"
          title={locale === 'zh' ? '无法读取本地副本' : 'No readable local copy'}
        >
          {locale === 'zh'
            ? 'Foop 文档坞 无法下载此链接，请在下方选择已保存的文件。菜单支持最大 16 MB 的本地副本。'
            : 'Foop 文档坞 cannot download this link. Choose a saved file below. The menu supports local copies up to 16 MB.'}
        </Note>
      )}
      <div
        role="button"
        tabIndex={0}
        aria-label={displayLabel}
        aria-describedby={displayHint ? `${id}-hint` : undefined}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            open()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cx(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors',
          dragging
            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
            : 'border-slate-300 bg-white hover:border-brand-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800',
          className,
        )}
      >
        <span
          className={cx(
            'flex h-12 w-12 items-center justify-center rounded-full',
            dragging
              ? 'bg-brand-100 text-brand-600 dark:bg-brand-800 dark:text-brand-200'
              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
          )}
        >
          <Icon name="upload" className="h-6 w-6" />
        </span>
        <div>
          <p className="font-medium text-slate-700 dark:text-slate-200">{displayLabel}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('paste')}</p>
          {displayHint && (
            <p id={`${id}-hint`} className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {displayHint}
            </p>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
      {oversized.length > 0 && (
        <Note
          type="warning"
          title={locale === 'zh' ? '文件较大——处理可能需要一些时间' : 'Large file — this may take a while'}
          className="mt-3"
        >
          {locale === 'zh' ? (
            <>
              {oversized.length === 1 ? (
                <>
                  <span className="font-medium">{oversized[0].name}</span> 大小为{' '}
                  {formatBytes(oversized[0].size)}。
                </>
              ) : (
                <>所选文件中有 {oversized.length} 个超过 {formatBytes(LARGE_FILE_BYTES)}。</>
              )}{' '}
              所有处理仍在当前标签页本地运行，耗时和内存占用会偏高，请在处理完成前保持页面打开。你仍可继续操作。
            </>
          ) : (
            <>
              {oversized.length === 1 ? (
                <>
                  <span className="font-medium">{oversized[0].name}</span> is{' '}
                  {formatBytes(oversized[0].size)}.
                </>
              ) : (
                <>
                  {oversized.length} of the selected files are over {formatBytes(LARGE_FILE_BYTES)}.
                </>
              )}{' '}
              Everything still runs locally in this tab, so expect a slower job and higher memory
              use — and keep the tab open until it finishes. You can carry on regardless.
            </>
          )}
        </Note>
      )}
    </>
  )
}
