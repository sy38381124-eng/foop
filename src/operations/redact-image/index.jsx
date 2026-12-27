import { useLanguage } from '../../i18n/context.js'
import { useEffect, useMemo, useState } from 'react'
import Dropzone from '../../components/Dropzone.jsx'
import Progress from '../../components/Progress.jsx'
import Note from '../../components/Note.jsx'
import Icon from '../../components/Icon.jsx'
import DownloadButton from '../../components/DownloadButton.jsx'
import ImageResult from '../../components/ImageResult.jsx'
import { useJob } from '../../hooks/useJob.js'
import { decode, dimsOf, IMAGE_FORMATS_HINT } from '../../lib/imageCanvas.js'
import RegionPicker from './RegionPicker.jsx'
import { redactImage, STRENGTHS, DEFAULT_STRENGTH } from './helpers.js'

const MODES = [
  { key: 'pixelate', label: 'Pixelate', hint: 'Hard mosaic blocks' },
  { key: 'blur', label: 'Blur', hint: 'Soft, same detail removed' },
]

export default function RedactImage() {
  const { locale } = useLanguage()
  const [file, setFile] = useState(null)
  const [natural, setNatural] = useState(null)
  const [regions, setRegions] = useState([])
  const [mode, setMode] = useState('pixelate')
  const [strength, setStrength] = useState(DEFAULT_STRENGTH)
  const { running, progress, error, result, run, reset } = useJob()

  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => url && URL.revokeObjectURL(url), [url])

  useEffect(() => {
    if (!file) return
    let cancelled = false
    decode(file).then((bitmap) => {
      if (!cancelled) setNatural(dimsOf(bitmap))
      bitmap.close?.()
    })
    return () => {
      cancelled = true
    }
  }, [file])

  const pick = (files) => {
    setFile(files[0])
    setNatural(null)
    setRegions([])
    reset()
  }
  const change = (next) => {
    setRegions(next)
    reset()
  }
  const choose = (setter) => (value) => {
    setter(value)
    reset()
  }
  const go = () => run((p) => redactImage(file, regions, { mode, strength }, p))

  return (
    <div className="space-y-6">
      <Dropzone
        onFiles={pick}
        accept="image/*"
        multiple={false}
        label="Drop an image here or click to browse"
        hint={`${IMAGE_FORMATS_HINT} — hide faces, names or account numbers before sharing a screenshot`}
        icon="image"
      />

      {file && natural && (
        <>
          <div className="card space-y-3 p-4">
            <span className="field-label">{locale === 'zh' ? '在图片上拖动框选需要遮盖的区域' : 'Drag on the image to cover something'}</span>
            <RegionPicker url={url} natural={natural} regions={regions} onChange={change} />
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span>
                {locale === 'zh' ? (regions.length === 0 ? '尚未框选区域' : `已框选 ${regions.length} 处区域 — 可继续拖动添加`) : (regions.length === 0 ? 'No regions yet' : `${regions.length} region(s) — drag again to add another`)}
              </span>
              {regions.length > 0 && (
                <button type="button" className="btn-ghost" onClick={() => change([])}>
                  <Icon name="trash" className="h-4 w-4" />
                  {locale === 'zh' ? '清空全部' : 'Clear all'}
                </button>
              )}
            </div>
          </div>

          <div className="card grid gap-4 p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="field-label">{locale === 'zh' ? '遮盖方式' : 'Effect'}</span>
              {MODES.map(({ key, label, hint }) => (
                <label key={key} className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="redact-mode"
                    checked={mode === key}
                    onChange={() => choose(setMode)(key)}
                    className="mt-1 accent-brand-600"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{locale === 'zh' ? ({ pixelate: '马赛克像素化', blur: '高斯模糊' }[key] || label) : label}</span>
                    <span className="block text-xs text-slate-400">{locale === 'zh' ? ({ pixelate: '方块状马赛克遮挡', blur: '柔和模糊效果，同样彻底清除细节' }[key] || hint) : hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <div className="space-y-2">
              <span className="field-label">{locale === 'zh' ? '强度' : 'Strength'}</span>
              {Object.keys(STRENGTHS).map((key) => (
                <label key={key} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="redact-strength"
                    checked={strength === key}
                    onChange={() => choose(setStrength)(key)}
                    className="accent-brand-600"
                  />
                  <span className="text-sm capitalize">{locale === 'zh' ? ({ low: '弱', medium: '中', high: '强' }[key] || key) : key}</span>
                </label>
              ))}
              <p className="text-xs text-slate-400">
                {locale === 'zh' ? '强度越高，马赛克色块越大、保留的原图细节越少。' : 'Stronger means fewer, larger blocks — less of the original left behind.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={go}
              disabled={running || regions.length === 0}
            >
              <Icon name="eraser" className="h-4 w-4" />
              {locale === 'zh' ? '应用遮盖' : 'Redact Image'}
            </button>
            {result && !running && <DownloadButton result={result} />}
          </div>

          {regions.length === 0 && (
            <Note type="info">{locale === 'zh' ? '请先在图片上框选需要隐藏的区域，再点击应用遮盖。' : 'Drag a box over anything you want hidden, then redact.'}</Note>
          )}
        </>
      )}

      {running && progress && <Progress value={progress.value} message={progress.message} />}
      {error && (
        <Note type="error" title={locale === 'zh' ? '图片处理失败' : 'Couldn’t redact this image'}>
          {error}
        </Note>
      )}
      {result && !running && (
        <>
          <Note type="info" title={locale === 'zh' ? '处理完成' : 'Done'}>
            {locale === 'zh' ? `已对 ${result.regions} 处区域进行${result.mode === 'blur' ? '模糊' : '马赛克'}处理。隐藏区域的原始像素已被彻底破坏，而非可剥离的遮罩图层。` : `${result.regions} region(s) ${result.mode === 'blur' ? 'blurred' : 'pixelated'}. The hidden detail is gone from the exported pixels — it is not an overlay you can peel off.`}
          </Note>
          <ImageResult result={result} />
        </>
      )}
    </div>
  )
}
