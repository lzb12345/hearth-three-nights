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

正式站使用 EdgeOne Makers 项目 `hearth-three-nights`，生产环境绑定 `play.yibinai.cn`，代码仓库为 [lzb12345/hearth-three-nights](https://github.com/lzb12345/hearth-three-nights)。阿里云 DNS 保留 `play` 的 CNAME 记录，目标为 EdgeOne 提供的 `play.yibinai.cn.pages.dnsoe8.com`。

EdgeOne 项目已启用 GitHub 集成与生产自动部署，生产分支为 `main`。当前构建配置为仓库根目录 `.`、构建命令 `python3 build.py`、构建输出目录 `site`。每次提交合并到 `main` 后，EdgeOne 会在生产环境构建并更新正式站。生产环境的自动部署开关在 EdgeOne 项目设置中保持开启。

## 后续同步

1. 从 `main` 新建功能分支，在 `game/` 修改玩法与美术，或直接在 `site/` 修改官网页面、帮助和展示素材。
2. 本地运行 `python build.py`、`python build.py --check` 和上方 Node.js 测试，确认源码与 `site/play/index.html` 一致后提交并创建拉取请求。
3. 拉取请求合并到 `main` 后，GitHub Actions 会继续执行验证、打包和校验。EdgeOne GitHub 集成会自动使用 `main` 构建 `site/` 并发布到生产环境。
4. 在 EdgeOne Makers 的“构建部署”中查看本次构建状态与提交号。只有构建成功后，正式站才会切换到新版本。
5. 用 HTTPS 访问 `https://play.yibinai.cn/`、`/play/` 与 `/help/`，核对版本标题，分别在桌面和手机开局、走动并刷新接续。

如果需要人工回滚，在 EdgeOne 的构建部署记录中选择上一条成功的生产部署重新发布。GitHub Actions 仍会保留每次 `main` 构建产物，便于离线校验。
