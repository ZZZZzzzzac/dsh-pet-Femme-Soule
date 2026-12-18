#!/usr/bin/env node
/**
 * 将本地已安装的 dsh-pet（0.4.14）上游写死的工具调用气泡台词替换为「梵·醺儿」人设版。
 *
 * 用法：
 *   node extras/tool-detail/patch-dsh-pet.mjs                       # 自动定位默认 DSH web profile 中的 dsh-pet 并替换
 *   node extras/tool-detail/patch-dsh-pet.mjs --pkg "<dsh-pet目录>" # 指定已安装的 dsh-pet 包目录
 *   node extras/tool-detail/patch-dsh-pet.mjs --dry-run             # 仅预览命中数量，不写盘
 *   node extras/tool-detail/patch-dsh-pet.mjs --restore             # 从 .bak 备份一键还原上游原版
 *
 * 安全说明：
 *   1. 首次替换前会保存 `<file>.bak`（若已存在则保留原版备份，不覆盖）。
 *   2. 写入前先 unlink 再写新文件，彻底断开 pnpm 硬链接，绝不污染 pnpm 全局存储。
 *   3. 只替换 `copy.ts` 对应文本段中的字符串字面量，不改任何逻辑结构。
 */

import { copyFileSync, existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const LINES_PATH = join(__dirname, 'lines.json')

const COPY_FILES = [
  'src/host/tool-detail/copy.ts',
  'lib/index.js',
  'lib/standalone.js',
  'lib/app.js',
]

const DETAIL_FILES = [
  'src/host/tool-detail/detail.ts',
  'lib/index.js',
  'lib/standalone.js',
  'lib/app.js',
]

const ALL_FILES = [...new Set([...COPY_FILES, ...DETAIL_FILES])]
const UNKNOWN_START = '/* FANXUNER_UNKNOWN_START */'
const UNKNOWN_END = '/* FANXUNER_UNKNOWN_END */'

function parseArgs(argv) {
  const opts = { pkg: '', restore: false, dryRun: false, help: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--pkg' && argv[i + 1]) opts.pkg = argv[++i]
    else if (a.startsWith('--pkg=')) opts.pkg = a.slice(6)
    else if (a === '--restore') opts.restore = true
    else if (a === '--dry-run') opts.dryRun = true
    else if (a === '-h' || a === '--help') opts.help = true
  }
  return opts
}

function defaultPkgDir() {
  const dshHome = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(dshHome, 'profiles', 'web', 'node_modules', 'dsh-pet')
}

/** 断开 pnpm 硬链接的安全写盘：先删目标再写新 inode。 */
function writeDetached(filePath, content) {
  if (existsSync(filePath)) unlinkSync(filePath)
  writeFileSync(filePath, content, 'utf8')
}

function loadSpec() {
  const spec = JSON.parse(readFileSync(LINES_PATH, 'utf8'))
  const pairs = []
  for (const g of spec.groups || []) {
    for (const [from, to] of g.replacements || []) {
      pairs.push([from, to])
    }
  }
  // 长串优先，避免短串误匹配长串子串
  pairs.sort((a, b) => b[0].length - a[0].length)
  const unknownToolLines = Array.isArray(spec.unknownToolLines) ? spec.unknownToolLines : []
  return { pairs, unknownToolLines }
}

function patchUnknownPool(text, unknownToolLines) {
  if (!unknownToolLines.length) return { ok: true, changed: false, next: text }
  const expr = `${UNKNOWN_START}${JSON.stringify(unknownToolLines)}${UNKNOWN_END}`
  const s = text.indexOf(UNKNOWN_START)
  const e = text.indexOf(UNKNOWN_END, s >= 0 ? s : 0)
  if (s >= 0 && e > s) {
    const next = text.slice(0, s) + expr + text.slice(e + UNKNOWN_END.length)
    return { ok: true, changed: next !== text, next }
  }
  const needle = 'return clip(UNKNOWN_TOOL_LINE);'
  if (!text.includes(needle)) {
    return { ok: false, reason: '未定位到 UNKNOWN_TOOL_LINE 调用点' }
  }
  const next = text.replace(needle, `return clip(pickLine(${expr}));`)
  return { ok: true, changed: true, next }
}

function patchContent(text, pairs, isTs) {
  const startMarker = 'const FILE_COPY'
  const endMarker = isTs ? 'export const SILENT_TOOLS' : 'const SILENT_TOOLS'
  const start = text.indexOf(startMarker)
  const end = text.indexOf(endMarker, start >= 0 ? start : 0)
  if (start < 0 || end < 0 || end <= start) {
    return { ok: false, reason: '未定位到 copy.ts 文案段（上游版本结构可能已变化）' }
  }

  let block = text.slice(start, end)
  const quote = isTs ? "'" : '"'
  let replaced = 0
  let alreadyPatched = 0
  const missing = []

  for (const [from, to] of pairs) {
    const srcLit = quote + from + quote
    const dstLit = quote + to + quote
    if (block.includes(srcLit)) {
      block = block.split(srcLit).join(dstLit)
      replaced++
    } else if (block.includes(dstLit)) {
      alreadyPatched++
    } else {
      missing.push(from)
    }
  }

  const next = text.slice(0, start) + block + text.slice(end)
  return { ok: true, next, replaced, alreadyPatched, missing }
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    console.log(
      '用法：node patch-dsh-pet.mjs [--pkg <dsh-pet包目录>] [--dry-run] [--restore]\n' +
      `默认目录：${defaultPkgDir()}`,
    )
    process.exit(0)
  }

  const pkgDir = resolve(opts.pkg || defaultPkgDir())
  if (!existsSync(join(pkgDir, 'package.json'))) {
    console.error(`找不到 dsh-pet 包目录（缺少 package.json）：${pkgDir}`)
    console.error('请通过 --pkg "<已安装的 dsh-pet 目录>" 显式指定路径。')
    process.exit(1)
  }

  const pkgMeta = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  console.log(`目标包：${pkgMeta.name}@${pkgMeta.version} (${pkgDir})`)

  if (opts.restore) {
    let restored = 0
    for (const rel of ALL_FILES) {
      const target = join(pkgDir, rel)
      const bak = `${target}.bak`
      if (!existsSync(bak)) {
        console.log(`  [跳过] ${rel}（没有 .bak 备份）`)
        continue
      }
      if (!opts.dryRun) {
        if (existsSync(target)) unlinkSync(target)
        copyFileSync(bak, target)
      }
      console.log(`  [还原] ${rel}${opts.dryRun ? '（dry-run）' : ''}`)
      restored++
    }
    console.log(restored ? `已还原 ${restored} 个文件，请重启整个 DSH 宿主进程生效。` : '没有可还原的备份文件。')
    return
  }

  const { pairs, unknownToolLines } = loadSpec()
  let touched = 0
  for (const rel of ALL_FILES) {
    const target = join(pkgDir, rel)
    if (!existsSync(target)) {
      console.log(`  [跳过] ${rel}（文件不存在）`)
      continue
    }
    let current = readFileSync(target, 'utf8')
    const notes = []
    let changed = false

    if (COPY_FILES.includes(rel)) {
      const res = patchContent(current, pairs, rel.endsWith('.ts'))
      if (!res.ok) {
        console.warn(`  [警告] ${rel}：${res.reason}`)
        continue
      }
      if (res.missing.length) {
        console.warn(`  [提示] ${rel} 有 ${res.missing.length} 条未命中：${res.missing.slice(0, 3).join(' / ')}`)
      }
      if (res.replaced > 0) {
        current = res.next
        changed = true
      }
      notes.push(`文案 新替换 ${res.replaced} / 已有 ${res.alreadyPatched}`)
    }

    if (DETAIL_FILES.includes(rel)) {
      const ures = patchUnknownPool(current, unknownToolLines)
      if (!ures.ok) {
        console.warn(`  [警告] ${rel}：${ures.reason}`)
      } else {
        if (ures.changed) {
          current = ures.next
          changed = true
          notes.push(`未知工具兜底池更新为 ${unknownToolLines.length} 句`)
        } else {
          notes.push(`未知工具兜底池已是 ${unknownToolLines.length} 句`)
        }
      }
    }

    if (!changed) {
      console.log(`  [已是最新] ${rel}（${notes.join('；')}）`)
      continue
    }
    if (!opts.dryRun) {
      const bak = `${target}.bak`
      if (!existsSync(bak)) copyFileSync(target, bak)
      writeDetached(target, current)
    }
    console.log(`  [替换] ${rel}：${notes.join('；')}${opts.dryRun ? '（dry-run）' : ''}`)
    touched++
  }

  if (opts.dryRun) {
    console.log('dry-run 预览完成，未修改任何文件。')
  } else if (touched > 0) {
    console.log(`全部替换完成（共处理 ${touched} 个文件，原文件已备份为 .bak）。请重启整个 DSH 宿主进程（不只是桌宠窗口）生效。`)
  } else {
    console.log('未产生新改动。')
  }
}

main()
