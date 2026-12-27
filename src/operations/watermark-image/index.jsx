import { useLanguage } from '../../i18n/context.js'
import { useState } from 'react'
import Dropzone from '../../components/Dropzone.jsx'
import Progress from '../../components/Progress.jsx'
import Note from '../../components/Note.jsx'
import Icon from '../../components/Icon.jsx'
import ResultGallery from '../../components/ResultGallery.jsx'
import { useJob } from '../../hooks/useJob.js'
import { formatBytes } from '../../lib/format.js'
import { watermarkImages, POSITIONS } from './helpers.js'
import { IMAGE_FORMATS_HINT } from '../../lib/imageCanvas.js'

export default function WatermarkImage() {
  const { locale } = useLanguage()
  const [files, setFiles] = useState([])
  const [mode, setMode] = useState('text')
  const [text, setText] = useState('CONFIDENTIAL')
  const [logo, setLogo] = useState(null)
  const [position, setPosition] = useState('bottom-right')
  const [layout, setLayout] = useState('single')
  const [opacity, setOpacity] = useState(0.35)
  const [scale, setScale] = useState(0.25)
  const [color, setColor] = useState('#ffffff')
  const [angle, setAngle] = useState(30)
  const { running, progress, error, result, run, reset } = useJob()

  const pick = (picked) => {
    setFiles(picked)
    reset()
  }
  const go = () =>
    run((p) =>
      watermarkImages(
        files,
        {
          mode,
          text,
          logo,
          position,
          layout,
          opacity: Number(opacity),
          scale: Number(scale),
          color,
          angle: Number(angle),
        },
        p,
      ),
    )

  return (
    <div className="space-y-6">
      <Dropzone
        onFiles={pick}
        accept="image/*"
        multiple
        label="Drop images here or click to browse"
        hint={`${IMAGE_FORMATS_HINT} — one image or a whole batch, all getting the same mark`}
        icon="image"
      />

      {files.length > 0 && (
        <>
          <div className="card flex items-center gap-3 p-3">
            <Icon name="image" className="h-5 w-5 text-brand-600" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {files.length === 1 ? files[0].name : (locale === 'zh' ? `已选择 ${files.length} 张图片` : `${files.length} images`)}
            </span>
            <span className="text-xs text-slate-400">
              {formatBytes(files.reduce((sum, f) => sum + f.size, 0))}
            </span>
          </div>

          <div className="card space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '水印类型' : 'Watermark'}</span>
                <select
                  className="field-input"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                >
                  <option value="text">{locale === 'zh' ? '文字水印' : 'Text'}</option>
                  <option value="logo">{locale === 'zh' ? 'Logo 图片水印' : 'Logo image'}</option>
                </select>
              </label>

              {mode === 'text' ? (
                <label className="space-y-1">
                  <span className="field-label">{locale === 'zh' ? '水印文字' : 'Text'}</span>
                  <input
                    className="field-input"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="CONFIDENTIAL"
                  />
                </label>
              ) : (
                <label className="space-y-1">
                  <span className="field-label">{locale === 'zh' ? '选择 Logo 图片' : 'Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="field-input"
                    onChange={(e) => {
                      setLogo(e.target.files?.[0] || null)
                      reset()
                    }}
                  />
                </label>
              )}

              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '布局方式' : 'Layout'}</span>
                <select
                  className="field-input"
                  value={layout}
                  onChange={(e) => setLayout(e.target.value)}
                >
                  <option value="single">{locale === 'zh' ? '单个位置' : 'Single placement'}</option>
                  <option value="tile">{locale === 'zh' ? '平铺满整张图片' : 'Tiled across the image'}</option>
                </select>
              </label>

              {layout === 'single' ? (
                <label className="space-y-1">
                  <span className="field-label">{locale === 'zh' ? '水印位置' : 'Position'}</span>
                  <select
                    className="field-input"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                  >
                    {POSITIONS.map((p) => (
                      <option key={p} value={p}>
                        {p.replace('-', ' ')}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="space-y-1">
                  <span className="field-label">{locale === 'zh' ? '角度：' : 'Angle: '}{angle}°</span>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    value={angle}
                    onChange={(e) => setAngle(e.target.value)}
                    className="w-full accent-brand-600"
                  />
                </label>
              )}

              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '不透明度：' : 'Opacity: '}{Math.round(opacity * 100)}%</span>
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => setOpacity(e.target.value)}
                  className="w-full accent-brand-600"
                />
              </label>

              <label className="space-y-1">
                <span className="field-label">{locale === 'zh' ? '大小：占图片宽度的 ' : 'Size: '}{Math.round(scale * 100)}%{locale === 'zh' ? '' : ' of width'}</span>
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={scale}
                  onChange={(e) => setScale(e.target.value)}
                  className="w-full accent-brand-600"
                />
              </label>

              {mode === 'text' && (
                <label className="space-y-1">
                  <span className="field-label">{locale === 'zh' ? '颜色' : 'Color'}</span>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="field-input h-10 p-1"
                  />
                </label>
              )}
            </div>
          </div>

          <button type="button" className="btn-primary" onClick={go} disabled={running}>
            <Icon name="droplet" className="h-4 w-4" />
            {locale === 'zh' ? (files.length > 1 ? `为 ${files.length} 张图片加水印` : '添加水印') : (files.length > 1 ? `Watermark ${files.length} images` : 'Add watermark')}
          </button>
        </>
      )}

      {running && progress && <Progress value={progress.value} message={progress.message} />}
      {error && <Note type="error" title={locale === 'zh' ? '添加水印失败' : 'Watermark failed'}>{error}</Note>}
      {result && !running && (
        <ResultGallery results={result} zipName="Foop 文档坞-watermarked.zip" />
      )}
    </div>
  )
}
