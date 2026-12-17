> 请购买《酒鬼女神的酒诡》原版，支持游戏与创作者：[Steam 页面](https://store.steampowered.com/app/4150720/)

# 梵·醺儿 · dsh-pet 角色包

<img src="pet/Femme-Soule-avatar.webp" alt="梵·醺儿" width="180">

《酒鬼女神的酒诡》的梵·醺儿（Femme Soule）桌宠，适用于 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 0.4.14。可搭配 DSH 插件或上游提供的[独立版](https://github.com/PC2005-cloud/dsh-pet/releases/tag/v0.4.14)使用。

<!-- 预览 GIF 由 WebM 转出；点击图片可打开仓库中的原 WebM。 -->
<p align="center">
  <a href="pet/Femme-Soule-animation/Standby_A02_微笑.webm"><img src="extras/readme/Standby_A02_微笑.gif" width="140" alt="微笑"></a>
  <a href="pet/Femme-Soule-animation/Cheers_C1_高举酒杯.webm"><img src="extras/readme/Cheers_C1_高举酒杯.gif" width="140" alt="高举酒杯"></a>
  <a href="pet/Femme-Soule-animation/Proposal_B_坏笑.webm"><img src="extras/readme/Proposal_B_坏笑.gif" width="140" alt="坏笑"></a>
  <a href="pet/Femme-Soule-animation/Result_C_喝高晃悠.webm"><img src="extras/readme/Result_C_喝高晃悠.gif" width="140" alt="喝高晃悠"></a>
</p>

## 安装

[下载完整角色包 ZIP](https://github.com/ZZZZzzzzac/dsh-pet-Femme-Soule/archive/refs/heads/main.zip)。解压后打开包含 `pet` 文件夹的目录。

1. 启动一次 dsh-pet 后退出，在下表中找到对应的数据目录。
2. 将整个 `pet` 文件夹合并到数据目录。角色配置、头像和 56 段透明动画都在这个文件夹里。
3. 首次安装时，如果想让桌面只显示梵·醺儿，可将 [main-config.jsonc](main-config.jsonc) 一起复制到数据目录，与 `pet` 文件夹并列。它会隐藏内置宠物，关闭内置宠物的余额查询、碎碎念和工作状态联动。已有 `main-config.jsonc` 或 `main-config.json` 的用户请保留自己的主配置，在设置里隐藏内置宠物即可。
4. 重新启动 dsh-pet，梵·醺儿会出现在桌面右下角。

| 使用方式 | 数据目录 |
| --- | --- |
| Windows 默认位置 | `%USERPROFILE%\.dsh\dsh-pet\` |
| Linux 或 macOS 默认位置 | `~/.dsh/dsh-pet/` |
| 自定义 DSH 主目录 | `$DSH_HOME/dsh-pet/` |
| 独立版已选择把配置保存在程序目录 | 程序目录下的 `data/` |

[梵·醺儿的角色配置](pet/Femme-Soule-config.json) 保存显示大小与位置、人设、台词、动作分组及权重。更新角色包前，请先备份自己修改过的同名配置。

## 动作和台词

56 段透明 WebM 沿用画集编号，文件名形如 `Standby_A02_微笑.webm`。站立 A 的 16 段表情用于待机。左键点击时从 29 段回应中随机播放一段，包括站立 B、无聊和三档寡淡。拖拽时从 Q版变形、震惊、暗中观察、开心大笑、心满意足、欢呼雀跃和喝高晃悠中随机选取。右键动作菜单按待机、拖拽、点击回应、余额档位、碎碎念和工作状态分组，同一动作可用于多个场景。每段动画在导出时已按动作设好重复次数和末帧停留时长。右键可点播，也可使用原版的睡觉和唤醒功能。

<p align="center">
  <a href="pet/Femme-Soule-animation/Drink_A2_轻抿一口_爽喝.webm"><img src="extras/readme/Drink_A2_轻抿一口_爽喝.gif" width="140" alt="轻抿一口·爽喝"></a>
  <a href="pet/Femme-Soule-animation/Result_A1_托腮发呆.webm"><img src="extras/readme/Result_A1_托腮发呆.gif" width="140" alt="托腮发呆"></a>
  <a href="pet/Femme-Soule-animation/ProposalAccepted_B_好耶.webm"><img src="extras/readme/ProposalAccepted_B_好耶.gif" width="140" alt="好耶"></a>
  <a href="pet/Femme-Soule-animation/Puke_03_捂嘴.webm"><img src="extras/readme/Puke_03_捂嘴.gif" width="140" alt="捂嘴"></a>
</p>

在有三档醉意的动作中，A、B、C 依次对应从低到高的醉意。Drink 和 Result 末尾的 1 表示寡淡，2 表示爽喝。第三档爽喝的结果沿用画集原名 Result_C。思考时随机播放三种托腮，出结果时播放提议或接受提议，成功时喝酒或爽喝，出错时播放醉酒动作。

碎碎念和对话使用 dsh-pet 自带的模型功能，角色人设写在 `Femme-Soule-config.json` 的 `whisperPrompt`。自动碎碎念和余额查询默认关闭。需要自动碎碎念时，请先在宿主或独立版里配置模型，再打开这只桌宠的碎碎念开关。睡眠提示和六档工作状态使用预设台词，工作状态联动需要 DSH 宿主。

## 可选：把点击音替换成「ダーリン」

dsh-pet 0.4.14 的点击音不是可配置项：文件固定为 dsh-pet 包内的 `assets/sound/click-duck.wav`；`main-config.jsonc` 里只有全局的 `clickSoundEnabled` 开关（默认 `true`，没有按宠物单独的开关）。本仓库提供了截自游戏语音 `BATTLE_B-CHOICE_PHASE000_020` 开头的「ダーリン」的替换文件：[extras/click-sound/click-duck.wav](extras/click-sound/click-duck.wav)（0.77 秒，48 kHz 单声道 16-bit）。

<p align="center">
  <a href="pet/Femme-Soule-animation/Standby_C06_抛酒杯.webm"><img src="extras/readme/Standby_C06_抛酒杯.gif" width="140" alt="抛酒杯"></a>
  <a href="pet/Femme-Soule-animation/Standby_A07_好奇.webm"><img src="extras/readme/Standby_A07_好奇.gif" width="140" alt="好奇"></a>
</p>

部署角色包的 agent 按以下步骤替换：

1. 找到**已安装的 dsh-pet 包目录**（含 `package.json` 的目录），不是角色包数据目录 `~/.dsh/dsh-pet/`：
   - DSH 插件：`$DSH_HOME/profiles/<profile>/node_modules/dsh-pet`；Windows 默认是 `%USERPROFILE%\.dsh\profiles\<profile>\node_modules\dsh-pet`
   - 独立版 npm 安装：`<dsh-pet 安装目录>/node_modules/dsh-pet`
2. 备份并替换 `assets/sound/click-duck.wav`。先删除旧文件再复制，避免改到 pnpm 硬链接：

   Windows PowerShell：

   ```powershell
   $pkg = "C:\Users\<user>\.dsh\profiles\web\node_modules\dsh-pet"
   Copy-Item "$pkg\assets\sound\click-duck.wav" "$pkg\assets\sound\click-duck.wav.bak"
   Remove-Item "$pkg\assets\sound\click-duck.wav"
   Copy-Item "<本仓库>\extras\click-sound\click-duck.wav" "$pkg\assets\sound\click-duck.wav"
   ```

   Linux / macOS：

   ```sh
   pkg="$HOME/.dsh/profiles/web/node_modules/dsh-pet"
   cp "$pkg/assets/sound/click-duck.wav" "$pkg/assets/sound/click-duck.wav.bak"
   rm "$pkg/assets/sound/click-duck.wav"
   cp "<本仓库>/extras/click-sound/click-duck.wav" "$pkg/assets/sound/click-duck.wav"
   ```

3. 确认用户数据目录的 `main-config.jsonc` 没有把 `clickSoundEnabled` 设为 `false`（默认 `true`，全局生效）。
4. 重启 dsh-pet 宿主：DSH 插件模式重启对应 DSH profile 或重载 dsh-pet 插件；独立版重启 dsh-pet。
5. `dsh-pet` 升级会覆盖这个文件，升级后重新执行第 2 步。

素材 SHA-256：`0f7815c14f081fcfd9906b7ba9d7c4bb72a9e06af41c2781e36281fdb64a03f0`。请只在拥有游戏并有权使用的范围内使用。

## 重新导出动画

要调整循环次数或末帧停留时间，请在仓库中下载 [开发素材包](dev/Femme-Soule-Dev.zip)。用 Git 克隆仓库后也可以在 dev 目录下找到它。

<p align="center">
  <a href="pet/Femme-Soule-animation/Standby_B01_蹦跳.webm"><img src="extras/readme/Standby_B01_蹦跳.gif" width="140" alt="蹦跳"></a>
  <a href="pet/Femme-Soule-animation/Standby_C05_摇滚比手势.webm"><img src="extras/readme/Standby_C05_摇滚比手势.gif" width="140" alt="摇滚比手势"></a>
</p>

1. 完整解压开发包，安装 Python 3.10 或更高版本和 FFmpeg，确认命令行能运行 `ffmpeg` 和 `ffprobe`。
2. 编辑 `timing.json`。每个动作的 `loops` 是播放总次数，`holdSeconds` 是最后一帧额外停留的秒数。
3. 在解压目录运行 `python build.py`。脚本用 `source/` 里的 56 段单轮透明动画生成 `Femme-Soule-dsh-pet.zip`。

## 来源

角色和美术来自《酒鬼女神的酒诡》Digital Artbook，台词参考游戏中文文本。角色包为非官方作品，角色与素材版权归原权利人所有。

桌宠运行程序由 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 提供。配置格式参见[上游角色包说明](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.14/CONFIG.md)。
