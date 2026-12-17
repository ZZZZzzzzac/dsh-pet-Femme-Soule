#!/usr/bin/env node
/**
 * 将本地已安装的 dsh-pet（0.4.14）点击音效替换为「梵·醺儿」随机多选一语音池。
 *
 * 用法：
 *   node extras/click-sound/patch-click-sound.mjs                           # 默认使用「日常 / 温柔」组（39 条）
 *   node extras/click-sound/patch-click-sound.mjs --cat exclaim,question    # 按分类组合（daily/exclaim/multi/question/soft/bonus/all）
 *   node extras/click-sound/patch-click-sound.mjs --clips ID1,ID2,...       # 指定试听页挑出的语音 ID
 *   node extras/click-sound/patch-click-sound.mjs --pkg "<dsh-pet目录>"     # 指定已安装的 dsh-pet 包目录
 *   node extras/click-sound/patch-click-sound.mjs --dry-run                 # 仅预览选中条数与目标文件，不写盘
 *   node extras/click-sound/patch-click-sound.mjs --restore                 # 从 .bak 还原上游原版并清理复制的音频
 *
 * 安全说明：
 *   1. 首次修改前保存 `<file>.bak`（若已存在则保留原版备份，不覆盖）。
 *   2. 写入前先 unlink 再写新文件，断开 pnpm 硬链接，不污染 pnpm 全局存储。
 *   3. 复制的音频存放在 `assets/sound/fanxuner/`，不覆写原版 `assets/sound/click-duck.wav`。
 */

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const INDEX_PATH = join(__dirname, 'index.json')

const START_TAG = '/* FANXUNER_CLICK_SOUND_START */'
const END_TAG = '/* FANXUNER_CLICK_SOUND_END */'
const VALID_CATS = new Set(['daily', 'exclaim', 'multi', 'question', 'soft', 'bonus', 'all'])

function parseArgs(argv) {
  const opts = { pkg: '', cat: '', clips: '', restore: false, dryRun: false, list: false, help: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--pkg' && argv[i + 1]) opts.pkg = argv[++i]
    else if (a.startsWith('--pkg=')) opts.pkg = a.slice(6)
    else if (a === '--cat' && argv[i + 1]) opts.cat = argv[++i]
    else if (a.startsWith('--cat=')) opts.cat = a.slice(6)
    else if (a === '--clips' && argv[i + 1]) opts.clips = argv[++i]
    else if (a.startsWith('--clips=')) opts.clips = a.slice(8)
    else if (a === '--restore') opts.restore = true
    else if (a === '--dry-run') opts.dryRun = true
    else if (a === '--list') opts.list = true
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

function selectClips(records, opts) {
  if (opts.clips) {
    const byId = new Map(records.map((r) => [r.id, r]))
    const want = [...new Set(opts.clips.split(',').map((s) => s.trim()).filter(Boolean))]
    const missing = want.filter((id) => !byId.has(id))
    if (missing.length > 0) {
      console.error(`未找到以下语音 ID：${missing.join(', ')}`)
      process.exit(1)
    }
    return want.map((id) => byId.get(id))
  }

  const catList = (opts.cat || 'daily')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  const invalid = catList.filter((c) => !VALID_CATS.has(c))
  if (invalid.length > 0) {
    console.error(`未知分类：${invalid.join(', ')}（可选：daily, exclaim, multi, question, soft, bonus, all）`)
    process.exit(1)
  }
  if (catList.includes('all')) return records
  const catSet = new Set(catList)
  return records.filter((r) => catSet.has(r.cat))
}

function buildSpriteBlock(fileNames) {
  const urls = fileNames.map((f) => `  BASE + '/sound/fanxuner/${f}',`).join('\n')
  return [
    START_TAG,
    'const CLICK_SOUND_URLS = [',
    urls,
    '];',
    'const CLICK_SOUND_VOLUME = 0.5;',
    'const CLICK_SOUND_THROTTLE_MS = 100;',
    'let clickAudio = null;',
    "let currentClickUrl = '';",
    'let lastClickSoundIdx = -1;',
    'let lastClickSoundAt = 0;',
    'const playClickSound = () => {',
    '  if (!config || config.clickSoundEnabled !== true) return;',
    '  const now = Date.now();',
    '  if (now - lastClickSoundAt < CLICK_SOUND_THROTTLE_MS) return;',
    '  lastClickSoundAt = now;',
    '  try {',
    '    const n = CLICK_SOUND_URLS.length;',
    '    if (n === 0) return;',
    '    let idx = Math.floor(Math.random() * n);',
    '    if (n > 1 && idx === lastClickSoundIdx) idx = (idx + 1 + Math.floor(Math.random() * (n - 1))) % n;',
    '    lastClickSoundIdx = idx;',
    '    const url = CLICK_SOUND_URLS[idx];',
    '    if (!clickAudio) {',
    '      clickAudio = new Audio(url);',
    '      currentClickUrl = url;',
    '    } else {',
    '      clickAudio.pause();',
    '      if (currentClickUrl !== url) {',
    '        clickAudio.src = url;',
    '        currentClickUrl = url;',
    '      }',
    '    }',
    '    clickAudio.volume = CLICK_SOUND_VOLUME;',
    '    clickAudio.currentTime = 0;',
    '    const p = clickAudio.play();',
    "    if (p && typeof p.catch === 'function') p.catch(() => {});",
    '  } catch {',
    '    /* 音频不可用：静默忽略 */',
    '  }',
    '};',
    END_TAG,
  ].join('\n')
}

function buildClientBlock(fileNames) {
  const urls = fileNames.map((f) => `\tROUTE_PATH + "/sound/fanxuner/${f}",`).join('\n')
  return [
    START_TAG,
    'const CLICK_SOUND_URLS = [',
    urls,
    '];',
    'const CLICK_SOUND_VOLUME = .5;',
    'const CLICK_SOUND_THROTTLE_MS = 100;',
    'let clickAudio = null;',
    'let currentClickUrl = "";',
    'let lastClickSoundIdx = -1;',
    'let lastClickSoundAt = 0;',
    'let clickSoundEnabled = false;',
    'function setClickSoundEnabled(enabled$1) {',
    '\tclickSoundEnabled = enabled$1;',
    '}',
    'function playClickSound() {',
    '\tif (!clickSoundEnabled) return;',
    '\tconst now = Date.now();',
    '\tif (now - lastClickSoundAt < CLICK_SOUND_THROTTLE_MS) return;',
    '\tlastClickSoundAt = now;',
    '\ttry {',
    '\t\tconst n = CLICK_SOUND_URLS.length;',
    '\t\tif (n === 0) return;',
    '\t\tlet idx = Math.floor(Math.random() * n);',
    '\t\tif (n > 1 && idx === lastClickSoundIdx) idx = (idx + 1 + Math.floor(Math.random() * (n - 1))) % n;',
    '\t\tlastClickSoundIdx = idx;',
    '\t\tconst url = CLICK_SOUND_URLS[idx];',
    '\t\tif (!clickAudio) {',
    '\t\t\tclickAudio = new Audio(url);',
    '\t\t\tcurrentClickUrl = url;',
    '\t\t} else {',
    '\t\t\tclickAudio.pause();',
    '\t\t\tif (currentClickUrl !== url) {',
    '\t\t\t\tclickAudio.src = url;',
    '\t\t\t\tcurrentClickUrl = url;',
    '\t\t\t}',
    '\t\t}',
    '\t\tclickAudio.volume = CLICK_SOUND_VOLUME;',
    '\t\tclickAudio.currentTime = 0;',
    '\t\tclickAudio.play().catch(() => {});',
    '\t} catch {}',
    '}',
    END_TAG,
  ].join('\n')
}

function replaceTaggedOrRegion(text, startAnchor, endAnchor, replacement) {
  const tagStart = text.indexOf(START_TAG)
  const tagEnd = text.indexOf(END_TAG, tagStart >= 0 ? tagStart : 0)
  if (tagStart >= 0 && tagEnd > tagStart) {
    const next = text.slice(0, tagStart) + replacement + text.slice(tagEnd + END_TAG.length)
    return { ok: true, changed: next !== text, next }
  }

  const s = text.indexOf(startAnchor)
  if (s < 0) return { ok: false, reason: `未找到起点：${startAnchor}` }
  const e = text.indexOf(endAnchor, s)
  if (e < 0) return { ok: false, reason: `未找到终点：${endAnchor}` }

  // endAnchor 落在原块结束之后，保留前导换行以便衔接
  const regionEnd = e
  const before = text.slice(0, s)
  const after = text.slice(regionEnd)
  const next = before + replacement + '\n\n' + after
  return { ok: true, changed: true, next }
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  const records = JSON.parse(readFileSync(INDEX_PATH, 'utf8'))

  if (opts.help) {
    console.log(
      '用法：node patch-click-sound.mjs [--cat daily|exclaim|multi|question|soft|bonus|all] [--clips ID1,ID2,...] [--pkg <dsh-pet目录>] [--dry-run] [--restore] [--list]\n' +
        `默认分类：daily（日常 / 温柔，39 条）\n默认目录：${defaultPkgDir()}`,
    )
    process.exit(0)
  }

  if (opts.list) {
    const counts = {}
    for (const r of records) counts[r.cat] = (counts[r.cat] || 0) + 1
    console.log(`共 ${records.length} 条音频，分类统计：`, counts)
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

  const patchTargets = [
    {
      rel: 'runtime/electron-helper/sprite.js',
      startAnchor: "const CLICK_SOUND_URL = BASE + '/sound/click-duck.wav';",
      endAnchor: '// 单只宠物：',
      build: buildSpriteBlock,
    },
    {
      rel: 'lib/client.js',
      startAnchor: '/** 音效文件地址。 */\nconst CLICK_SOUND_URL = ROUTE_PATH + "/sound/click-duck.wav";',
      endAnchor: '//#endregion\n//#region src/client/menu-service.ts',
      build: buildClientBlock,
    },
  ]

  const soundSubDir = join(pkgDir, 'assets', 'sound', 'fanxuner')

  if (opts.restore) {
    let restored = 0
    for (const t of patchTargets) {
      const full = join(pkgDir, t.rel)
      const bak = full + '.bak'
      if (!existsSync(bak)) {
        console.log(`  [跳过] ${t.rel}（未找到 .bak 备份）`)
        continue
      }
      if (!opts.dryRun) {
        if (existsSync(full)) unlinkSync(full)
        copyFileSync(bak, full)
      }
      console.log(`  [${opts.dryRun ? '预演-还原' : '还原'}] ${t.rel}`)
      restored++
    }
    if (existsSync(soundSubDir)) {
      if (!opts.dryRun) rmSync(soundSubDir, { recursive: true, force: true })
      console.log(`  [${opts.dryRun ? '预演-清理' : '清理'}] assets/sound/fanxuner/`)
    }
    console.log(
      restored > 0
        ? `已${opts.dryRun ? '预演还原' : '还原'} ${restored} 个文件，重启 DSH / dsh-pet 生效。`
        : '没有可还原的备份文件。',
    )
    process.exit(0)
  }

  const selected = selectClips(records, opts)
  if (selected.length === 0) {
    console.error('选中音频数为 0，已取消。')
    process.exit(1)
  }

  const fileNames = selected.map((r) => `${r.id}.wav`)
  console.log(`选中音频：${selected.length} 条（${opts.clips ? '自定义 --clips' : `分类 ${opts.cat || 'daily'}`}）`)

  if (!opts.dryRun) {
    mkdirSync(soundSubDir, { recursive: true })
    const wantSet = new Set(fileNames)
    for (const existing of readdirSync(soundSubDir)) {
      if (!wantSet.has(existing)) unlinkSync(join(soundSubDir, existing))
    }
    for (const r of selected) {
      const src = join(__dirname, r.rel)
      const dst = join(soundSubDir, `${r.id}.wav`)
      if (existsSync(dst)) unlinkSync(dst)
      copyFileSync(src, dst)
    }
  }
  console.log(`  [${opts.dryRun ? '预演-音频' : '同步音频'}] assets/sound/fanxuner/ (${fileNames.length} 个 WAV)`)

  let failed = false
  for (const t of patchTargets) {
    const full = join(pkgDir, t.rel)
    if (!existsSync(full)) {
      console.warn(`  [跳过] 缺少文件：${t.rel}`)
      continue
    }
    const text = readFileSync(full, 'utf8')
    const replacement = t.build(fileNames)
    const res = replaceTaggedOrRegion(text, t.startAnchor, t.endAnchor, replacement)
    if (!res.ok) {
      console.error(`  [失败] ${t.rel}：${res.reason}`)
      failed = true
      continue
    }
    if (!res.changed) {
      console.log(`  [已是最新] ${t.rel}`)
      continue
    }
    if (opts.dryRun) {
      console.log(`  [预演-更新] ${t.rel}：将写入 ${fileNames.length} 条随机音效`)
      continue
    }
    const bak = full + '.bak'
    if (!existsSync(bak)) copyFileSync(full, bak)
    writeDetached(full, res.next)
    console.log(`  [更新] ${t.rel}：已写入 ${fileNames.length} 条随机音效`)
  }

  if (failed) process.exit(1)
  console.log(
    opts.dryRun
      ? '预演完成，未修改任何文件。'
      : '全部完成（原文件已备份为 .bak）。请重启 DSH 宿主或 dsh-pet 生效。',
  )
}

main()
