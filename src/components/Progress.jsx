import { useLanguage } from '../i18n/context.js'
import Icon from './Icon.jsx'

const EXACT_ZH = {
  'Working…': '处理中…',
  Done: '完成',
  'Saving…': '正在保存…',
  'Saving...': '正在保存…',
  'Saving PDF…': '正在保存 PDF…',
  'Finalizing…': '正在收尾处理…',
  'Finalizing PDF…': '正在生成最终 PDF…',
  'Finalizing PDF...': '正在生成最终 PDF…',
  'Decoding image…': '正在解码图片…',
  'Encoding…': '正在编码输出…',
  'Opening PDF…': '正在打开 PDF…',
  'Loading PDF…': '正在加载 PDF…',
  'Reading PDF…': '正在读取 PDF…',
  'Writing PDF…': '正在写入 PDF…',
  'Building PDF…': '正在生成 PDF…',
  'Building .docx…': '正在生成 .docx 文档…',
  'Building EPUB…': '正在生成 EPUB…',
  'Creating favicon.ico…': '正在生成 favicon.ico…',
  'Reading file locally…': '正在本地读取文件…',
  'Loading model…': '正在加载 AI 模型…',
  'Running AI model…': '正在运行 AI 模型…',
  'Applying mask…': '正在应用抠图蒙版…',
  'Cropping…': '正在裁剪…',
  'Resizing…': '正在调整尺寸…',
  'Transforming…': '正在变换图片…',
  'Converting colors…': '正在转换色彩…',
  'Inverting colors…': '正在反转颜色…',
  'Re-encoding without metadata…': '正在重新编码并清除元数据…',
  'Drawing text watermark…': '正在绘制文字水印…',
  'Drawing logo watermark…': '正在绘制 Logo 水印…',
  'Parsing HTML…': '正在解析 HTML…',
  'Parsing Markdown…': '正在解析 Markdown…',
  'Rendering PDF…': '正在渲染 PDF…',
  'Rendering PDF pages...': '正在渲染 PDF 页面…',
  'Reading document…': '正在读取文档…',
  'Laying out pages…': '正在排版页面…',
  'Applying edits…': '正在应用编辑内容…',
  'Assembling pages…': '正在组装页面…',
  'Filling fields…': '正在填写表单字段…',
  'Flattening…': '正在展平页面…',
  'Flattening form fields…': '正在展平表单字段…',
  'Baking annotations…': '正在固化批注…',
  'Removing JavaScript…': '正在移除 JavaScript…',
  'Removing embedded files…': '正在移除内嵌附件…',
  'Removing annotations…': '正在移除批注…',
  'Removing metadata…': '正在移除元数据…',
  'Reading CSV…': '正在读取 CSV…',
  'Reading EPUB structure...': '正在读取 EPUB 结构…',
  'Reading text...': '正在读取文本…',
  'Reading HTML...': '正在读取 HTML…',
  'Opening EPUB...': '正在打开 EPUB…',
  'Loading image...': '正在加载图片…',
  'Loading first image...': '正在加载第一张图片…',
  'Encoding animated GIF...': '正在编码动态 GIF…',
  'GIF created successfully.': 'GIF 制作成功。',
  'Calculating collage layout...': '正在计算拼图布局…',
  'Encoding collage...': '正在编码拼图…',
  'Reading image colors...': '正在读取图片色彩…',
  'Selecting dominant colors...': '正在提取主色调…',
  'Reading QR code...': '正在识别二维码…',
  'QR code decoded.': '二维码识别成功。',
  'Rendering QR…': '正在生成二维码…',
  'Writing metadata…': '正在写入元数据…',
  'Loading PowerPoint renderer…': '正在加载 PowerPoint 渲染器…',
  'Reading PowerPoint presentation…': '正在读取 PowerPoint 演示文稿…',
  'PDF ready.': 'PDF 已就绪。',
  'ZIP created successfully.': 'ZIP 压缩包创建成功。',
  'Encrypting PDF…': '正在加密 PDF…',
  'Finalizing protected PDF…': '正在生成加密 PDF…',
  'Removing PDF password…': '正在移除 PDF 密码…',
  'Finalizing unlocked PDF…': '正在生成解锁后的 PDF…',
}

const REGEX_ZH = [
  [/^Loading OCR engine/, () => '正在加载 OCR 引擎…'],
  [/^Loading PDF encryption engine/, () => '正在加载 PDF 加密引擎…'],
  [/^Loading PDF decryption engine/, () => '正在加载 PDF 解密引擎…'],
  [/^Encrypting PDF/, () => '正在加密 PDF…'],
  [/^Finalizing protected PDF/, () => '正在生成加密 PDF…'],
  [/^Removing PDF password/, () => '正在移除 PDF 密码…'],
  [/^Finalizing unlocked PDF/, () => '正在生成解锁后的 PDF…'],
  [/^Adjusting (\d+) of (\d+)…$/, (_, a, b) => `正在调整第 ${a} / ${b} 张…`],
  [/^Adjusting (.+)…$/, (_, n) => `正在调整 ${n}…`],
  [/^Reading (.+)…$/, (_, n) => `正在读取 ${n}…`],
  [/^Adding page (\d+) of (\d+)[….]+$/, (_, a, b) => `正在添加第 ${a} / ${b} 页…`],
  [/^Adding image (\d+) of (\d+)[….]+$/, (_, a, b) => `正在添加第 ${a} / ${b} 张图片…`],
  [/^Loading image (\d+) of (\d+)[….]+$/, (_, a, b) => `正在加载第 ${a} / ${b} 张图片…`],
  [/^Combining image (\d+) of (\d+)[….]+$/, (_, a, b) => `正在合成第 ${a} / ${b} 张图片…`],
  [/^Preparing image (\d+) of (\d+)[….]+$/, (_, a, b) => `正在处理第 ${a} / ${b} 张图片…`],
  [/^Compressing… (\d+)%$/, (_, p) => `正在压缩… ${p}%`],
  [/^Upscaling… (\d+)%$/, (_, p) => `正在放大处理… ${p}%`],
  [/^Compressing page (\d+) of (\d+)…$/, (_, a, b) => `正在压缩第 ${a} / ${b} 页…`],
  [/^Encoding ([A-Z0-9]+)…$/, (_, f) => `正在编码为 ${f}…`],
  [/^Cropping page (\d+)…$/, (_, a) => `正在裁剪第 ${a} 页…`],
  [/^Flipping page (\d+)\.{3}$/, (_, a) => `正在翻转第 ${a} 页…`],
  [/^Numbering page (\d+)…$/, (_, a) => `正在为第 ${a} 页添加页码…`],
  [/^Rotating page (\d+)…$/, (_, a) => `正在旋转第 ${a} 页…`],
  [/^Scanning page (\d+)…$/, (_, a) => `正在扫描第 ${a} 页…`],
  [/^Stamping page (\d+)…$/, (_, a) => `正在为第 ${a} 页盖章…`],
  [/^Stamping page (\d+) of (\d+)…$/, (_, a, b) => `正在处理第 ${a} / ${b} 页…`],
  [/^Converting page (\d+) of (\d+)…$/, (_, a, b) => `正在转换第 ${a} / ${b} 页…`],
  [/^Resizing page (\d+) of (\d+)…$/, (_, a, b) => `正在调整第 ${a} / ${b} 页尺寸…`],
  [/^Extracting page (\d+) of (\d+)…$/, (_, a, b) => `正在提取第 ${a} / ${b} 页…`],
  [/^Packing page (\d+) of (\d+)…$/, (_, a, b) => `正在打包第 ${a} / ${b} 页…`],
  [/^Building chapter (\d+) of (\d+)…$/, (_, a, b) => `正在生成第 ${a} / ${b} 章…`],
  [/^Building file (\d+) of (\d+)…$/, (_, a, b) => `正在生成第 ${a} / ${b} 个文件…`],
  [/^Rendering slide (\d+) of (\d+)…$/, (_, a, b) => `正在渲染第 ${a} / ${b} 张幻灯片…`],
  [/^Rendered slide (\d+) of (\d+)$/, (_, a, b) => `已渲染第 ${a} / ${b} 张幻灯片`],
  [/^Rendering page (\d+) \((\d+)\/(\d+)\)…$/, (_, p, a, b) => `正在渲染第 ${p} 页 (${a}/${b})…`],
  [/^Rendering thumbnail (\d+) of (\d+)…$/, (_, a, b) => `正在生成第 ${a} / ${b} 页缩略图…`],
  [/^Reading chapter (\d+) of (\d+)\.{3}$/, (_, a, b) => `正在读取第 ${a} / ${b} 章…`],
  [/^Reading image (\d+) of (\d+)/, (_, a, b) => `正在识别第 ${a} / ${b} 张图片…`],
  [/^Finished image (\d+) of (\d+)$/, (_, a, b) => `已完成第 ${a} / ${b} 张图片`],
  [/^Generating (\d+×\d+) icon…$/, (_, s) => `正在生成 ${s} 图标…`],
  [/^Merging (.+) \((\d+)\/(\d+)\)…$/, (_, n, a, b) => `正在合并 ${n} (${a}/${b})…`],
  [/^Redacting (\d+) region\(s\)…$/, (_, a) => `正在遮盖 ${a} 处区域…`],
  [/^Creating tile (\d+) of (\d+)\.{3}$/, (_, a, b) => `正在生成第 ${a} / ${b} 张切片…`],
  [/^Preparing (\d+) files…$/, (_, a) => `正在准备 ${a} 个文件…`],
  [/^Showing the first 2000 of (\d+) rows$/, (_, n) => `仅显示前 2000 行（共 ${n} 行）`],
  [/^Rendering row (\d+)…$/, (_, r) => `正在渲染第 ${r} 行…`],
  [/^File (\d+)\/(\d+): (.+)$/, (_, a, b, rest) => `文件 ${a}/${b}：${rest}`],
  [/^Finished (\d+) of (\d+) files$/, (_, a, b) => `已完成 ${a} / ${b} 个文件`],
]

function translateProgress(msg, locale) {
  if (locale !== 'zh' || !msg) return msg
  if (EXACT_ZH[msg]) return EXACT_ZH[msg]
  for (const [re, fn] of REGEX_ZH) {
    const m = msg.match(re)
    if (m) return fn(...m)
  }
  return msg
}

export default function Progress({ value, message = 'Working…' }) {
  const { locale } = useLanguage()
  const displayMessage = translateProgress(message, locale)
  const pct = value != null ? Math.round(Math.min(1, Math.max(0, value)) * 100) : null
  return (
    <div
      className="space-y-2"
      role="status"
      aria-live="polite"
      aria-label={pct != null ? `${displayMessage} ${pct}%` : displayMessage}
    >
      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <Icon name="spinner" className="h-4 w-4" />
        <span>{displayMessage}</span>
        {pct != null && <span className="ml-auto tabular-nums">{pct}%</span>}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={
            'h-full rounded-full bg-brand-600 transition-all duration-200 ' +
            (pct == null ? 'w-1/3 animate-pulse' : '')
          }
          style={pct != null ? { width: `${pct}%` } : undefined}
        />
      </div>
    </div>
  )
}