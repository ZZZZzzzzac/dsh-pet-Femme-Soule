# Femme-Soule（梵·醺儿） · dsh-pet 角色包

<img src="pet/Femme-Soule-avatar.webp" alt="Femme-Soule" width="180">

《酒鬼女神的酒诡》的 Femme-Soule（梵·醺儿）桌宠，适用于 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 0.4.14。可搭配 DSH 插件或上游提供的[独立版](https://github.com/PC2005-cloud/dsh-pet/releases/tag/v0.4.14)使用。

## 安装

1. 安装并启动一次 dsh-pet，随后退出。
2. 解压角色包，将里面的 `pet` 文件夹合并到下表对应的目录。通过 GitHub 的 **Code → Download ZIP** 下载时，先进入解压后的仓库目录。
3. 重新启动 dsh-pet。在设置的宠物列表里找到「Femme-Soule」。默认显示在桌面右下角，原来的宠物可以在设置里单独隐藏。

| 使用方式 | 要放入 `pet` 的目录 |
| --- | --- |
| Windows 默认位置 | `%USERPROFILE%\.dsh\dsh-pet\` |
| Linux 或 macOS 默认位置 | `~/.dsh/dsh-pet/` |
| 自定义 DSH 主目录 | `$DSH_HOME/dsh-pet/` |
| 独立版已选择把配置保存在程序目录 | 程序目录下的 `data/` |

安装后，`pet/Femme-Soule-config.json`、`pet/Femme-Soule-avatar.webp` 和 `pet/Femme-Soule-animation/` 应在同一级。若已有同名角色包，更新前可备份自己调整过的配置。

## 动作和台词

49 段透明 WebM 动画分为待机、互动、酒吧、胜负和醉态。站立表情和待机共用 18 段动作。每段动画在导出时已按动作设好重复次数和末帧停留时长。右键可点播，也可使用原版的睡觉和唤醒功能。

碎碎念和对话使用 dsh-pet 自带的模型功能，角色人设写在 `Femme-Soule-config.json` 的 `whisperPrompt`。自动碎碎念和余额查询默认关闭。需要自动碎碎念时，请先在宿主或独立版里配置模型，再打开这只桌宠的碎碎念开关。睡眠提示和六档工作状态使用预设台词，工作状态联动需要 DSH 宿主。

## 重新导出动画

要调整循环次数或末帧停留时间，请[下载开发素材包（9.6 MB）](https://raw.githubusercontent.com/ZZZZzzzzac/dsh-pet-Femme-Soule/main/dev/FanXuner-Dev-a606acd.zip)。用 Git 克隆仓库后也可以在 `dev/` 下找到它。

1. 完整解压开发包，安装 Python 3.10 或更高版本和 FFmpeg，确认命令行能运行 `ffmpeg` 和 `ffprobe`。
2. 编辑 `timing.json`。每个动作的 `loops` 是播放总次数，`holdSeconds` 是最后一帧额外停留的秒数。
3. 在解压目录运行 `python build.py`。脚本用 `source/` 里的 49 段单轮透明动画生成 `FanXuner-dsh-pet.zip`。

## 来源

角色和美术来自《酒鬼女神的酒诡》Digital Artbook，台词参考游戏中文文本。角色包为非官方作品，角色与素材版权归原权利人所有。

桌宠运行程序由 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 提供。配置格式参见[上游角色包说明](https://github.com/PC2005-cloud/dsh-pet/blob/v0.4.14/CONFIG.md)。
