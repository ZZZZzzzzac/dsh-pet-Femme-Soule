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

const TARGET_FILES = [
  'src/host/tool-detail/copy.ts',
  'lib/index.js',
  'lib/standalone.js',
  'lib/app.js',
]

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

function loadReplacements() {
  const spec = JSON.parse(readFileSync(LINES_PATH, 'utf8'))
  const pairs = []
  for (const g of spec.groups || []) {
    for (const [from, to] of g.replacements || []) {
      pairs.push([from, to])
    }
  }
  // 长串优先，避免短串误匹配长串子串
  pairs.sort((a, b) => b[0].length - a[0].length)
  return pairs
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
    for (const rel of TARGET_FILES) {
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
    console.log(restored ? `已还原 ${restored} 个文件，重启 DSH / dsh-pet 生效。` : '没有可还原的备份文件。')
    return
  }

  const pairs = loadReplacements()
  let touched = 0
  for (const rel of TARGET_FILES) {
    const target = join(pkgDir, rel)
    if (!existsSync(target)) {
      console.log(`  [跳过] ${rel}（文件不存在）`)
      continue
    }
    const raw = readFileSync(target, 'utf8')
    const res = patchContent(raw, pairs, rel.endsWith('.ts'))
    if (!res.ok) {
      console.warn(`  [警告] ${rel}：${res.reason}`)
      continue
    }
    if (res.missing.length) {
      console.warn(`  [提示] ${rel} 有 ${res.missing.length} 条未命中：${res.missing.slice(0, 3).join(' / ')}`)
    }
    if (res.replaced === 0 && res.alreadyPatched === pairs.length) {
      console.log(`  [已是最新] ${rel}（${res.alreadyPatched}/${pairs.length} 条已替换）`)
      continue
    }
    if (!opts.dryRun) {
      const bak = `${target}.bak`
      if (!existsSync(bak)) copyFileSync(target, bak)
      writeDetached(target, res.next)
    }
    console.log(`  [替换] ${rel}：新替换 ${res.replaced} 条，已有 ${res.alreadyPatched} 条${opts.dryRun ? '（dry-run）' : ''}`)
    touched++
  }

  if (opts.dryRun) {
    console.log('dry-run 预览完成，未修改任何文件。')
  } else if (touched > 0) {
    console.log(`全部替换完成（共处理 ${touched} 个文件，原文件已备份为 .bak）。请重启 DSH 宿主或 dsh-pet 生效。`)
  } else {
    console.log('未产生新改动。')
  }
}

main()
