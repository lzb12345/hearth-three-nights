# 归家夜话 · 三夜成家

一款可在浏览器中游玩的三夜家庭叙事游戏。玩家在像素家中走动、布置家具，为家人安顿旧物，并在三晚过后留下家庭纪念页。

## 本地运行

在仓库根目录执行以下命令，需要 Python 3.8 或更高版本。

```sh
python build.py
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

浏览器打开 http://127.0.0.1:8000/ 。首页通往游戏与操作说明，也可以直接进入 /play/。手机使用摇杆或点地面移动，电脑使用方向键或 WASD。进入“布置”后可以拖动家具、旋转、换色，再回到角色视角检验通道。

## 项目内容

- `site/` 为可直接发布的静态网站。把该目录的内容放在同一个 HTTPS 站点的根路径，首页、游戏和帮助分别位于 `/`、`/play/`、`/help/`。
- `game/` 包含游戏源码、户型和碰撞数据、剧情规则、角色与室内像素素材。角色动作预览在 `game/assets/室内设计师_动作预览.gif`。素材生成脚本仅在重新绘制家物图集时使用 Pillow。
- `build.py` 用 Python 标准库将游戏和图片嵌入 `site/play/index.html`。官网首页、帮助页及其静态资源在 `site/` 中直接编辑。

## 验证

游戏逻辑测试使用 Node.js 18 或更高版本。在仓库根目录运行以下命令。

```sh
python build.py --check
node --test game/rules.test.cjs game/lib/room-walk-space.test.cjs game/lib/interaction-route.test.cjs
```

首条命令会逐字节比对源码重建结果与仓库中的游戏页。0.9.0-rc.3 的游戏页为 339,474 字节，SHA-256 为 `54526a48f288de9a3b0880660072c95244024aefc9ac2a19fd3ea95ec1d293e0`。

## 存档

进度存放在当前浏览器、当前网站的本地存储中。更换网站或设备时，先在旧游戏的“暂停 → 存档手记”写出并复制进度，再在新游戏标题的“接续与备份”中粘贴代码，选择“读入粘贴的进度”和“接续这份记录”。

## 发布包

本地执行 `python package_site.py` 会检验游戏源码与发布页一致，在 `artifacts/` 生成 `hearth-three-nights-site.zip`、`hearth-three-nights-site.tar.gz` 和各自的 `.sha256` 校验文件。两个包的根目录都是网站根目录，可在根目录直接找到 `index.html`。

GitHub Actions 在推送到 main、提交拉取请求或手动触发时运行验证，并提供名为 `hearth-three-nights-site` 的构建产物。下载并解开 GitHub 提供的外层 ZIP 即可取得网站包和校验文件。

## 静态托管与域名

在 EdgeOne Makers 的直接上传项目中使用 `hearth-three-nights-site.zip`。首次配置时，在项目中添加 `play.yibinai.cn`，在阿里云 DNS 为主机记录 `play` 填写项目提供的实际 CNAME 目标。等待校验通过后，在项目中申请免费 HTTPS 证书。后续更新内容可使用现有域名和证书。创建项目和更新部署的界面见 [EdgeOne Makers 直接上传文档](https://pages.edgeone.ai/zh/document/direct-upload)。

## 后续同步

1. 从 main 新建功能分支，在 `game/` 修改玩法与美术，或直接在 `site/` 修改官网页面、帮助和展示素材。
2. 运行 `python build.py`、`python build.py --check` 和上方 Node.js 测试。把源码与重建的游戏页一并提交，开拉取请求，审核后合并到 main。
3. 下载该次 main 构建的 Actions 产物，解开 GitHub 的外层 ZIP。将内层 `hearth-three-nights-site.zip` 的 SHA-256 与 `hearth-three-nights-site.zip.sha256` 比对。Windows 可运行 `Get-FileHash hearth-three-nights-site.zip -Algorithm SHA256`。
4. 在 EdgeOne Makers 的同一个项目选择“构建部署 → 新建部署”，上传经校验的网站 ZIP。可先选“预览环境”测试，确认后再用同一个 ZIP 更新“生产环境”。直接上传项目由此步骤发布更新，GitHub Actions 负责构建和验证。
5. 用 HTTPS 访问 `https://play.yibinai.cn/`、`/play/` 与 `/help/`。核对游戏版本，分别在桌面和手机开局、走动并刷新接续。
