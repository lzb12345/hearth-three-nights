# 参与贡献

感谢你对《归家夜话·三夜成家》的关注。

## 开发环境

- Python 3.8 或更高版本
- Node.js 18 或更高版本
- 支持 ES2020 的桌面或移动浏览器

## 本地验证

在仓库根目录执行：

```sh
python build.py --check
node --test game/rules.test.cjs game/lib/room-walk-space.test.cjs game/lib/interaction-route.test.cjs
```

如果修改了游戏源码，先运行 `python build.py` 更新 `site/play/index.html`，再运行 `python build.py --check`。

## 提交修改

1. 从 `main` 创建功能分支。
2. 只提交与本次修改相关的源码、文档和可复现的测试。
3. 不要提交录屏、验收截图、发布包、个人账号信息、密钥或本地构建缓存。
4. 在拉取请求中说明修改内容、测试命令和桌面端、移动端的验证结果。

## 素材与授权

仓库中的代码以 MIT License 授权。游戏名称、品牌标识、原创插画、音频及第三方素材的授权范围以各自的署名和许可说明为准。提交新素材时，请在拉取请求中注明来源、作者和许可。

## 问题反馈

请在 GitHub Issues 中提供复现步骤、浏览器与设备、控制台错误和相关截图。提交前请删除账号、令牌、个人文件路径等敏感信息。
