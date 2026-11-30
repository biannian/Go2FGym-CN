# Go2FGym-CN

简体中文本地化增强版，基于上游 [gadominas/Go2FGym](https://github.com/gadominas/Go2FGym)。

本项目采用 **upstream source + localization overlay + build** 的方式维护，不长期维护一份与上游分叉的完整业务源码。

## 设计原则

- 上游 `Go2FGym.js` 是唯一业务逻辑来源。
- 中文界面、术语和动作翻译独立存放在 `translations/`。
- `runtime/localize.js` 通过 WebView DOM 本地化动态生成的界面文字。
- `scripts/build.mjs` 从固定的上游 Commit 拉取源码，注入本地化运行时，生成 Scriptable 可直接导入的单文件。
- 上游同步只更新 `upstream.json` 并创建 PR；不会自动覆盖正式发布文件。
- 补丁锚点失效、翻译文件格式错误或构建校验失败时，构建直接失败，不生成假成功版本。

## 当前基线

见 [upstream.json](./upstream.json)。初始基线固定为上游 main 的 Commit：

`240855b991e9c9fa0cb82424ee7aa82b8b398c2a`

## 构建

需要 Node.js 20 或更高版本，无第三方 npm 依赖。

```bash
npm run build:verify
```

生成文件：`dist/Go2FGym-CN.js`。main 分支会由 GitHub Actions 自动发布构建产物，也可以直接使用 [最新 Scriptable 脚本](https://raw.githubusercontent.com/biannian/Go2FGym-CN/main/dist/Go2FGym-CN.js)。

也可以指定上游分支或 Commit：

```bash
UPSTREAM_REF=main npm run build
UPSTREAM_REF=<commit-sha> npm run build
```

正式构建默认使用 `upstream.json` 中锁定的 Commit，确保可复现。

## 安装到 Scriptable

推荐使用仓库内的 [install-cn.js](./install-cn.js) 安装器：

1. 在 iPhone 上打开 `install-cn.js` 的 Raw 文件，使用分享菜单导入 Scriptable。
2. 运行安装器，选择「打开中文版」。它会把 `Go2FGym-CN.js` 安装到当前 Scriptable 脚本目录。
3. 首次启动接受免责声明，并在 Wi-Fi 下下载动作库。
4. 以后重新运行安装器即可手动更新；应用内更新器也已改为检查本仓库的 `releases.json`，不会下载上游英文版。

中文版保留上游 `APP_ID = go2fgym`，因此会沿用原版 `Go2FGym` 数据目录、训练记录、设置和 Keychain 密钥。建议迁移后以 Go2FGym-CN 作为唯一日常入口，避免同时运行两个版本时共享同一份数据。

直接下载：[中文版安装器](https://raw.githubusercontent.com/biannian/Go2FGym-CN/main/install-cn.js) · [完整中文版脚本](https://raw.githubusercontent.com/biannian/Go2FGym-CN/main/dist/Go2FGym-CN.js)

## 翻译维护

| 文件 | 内容 |
|---|---|
| `translations/ui.zh-CN.json` | 按钮、标题、提示、设置、弹窗等界面文字 |
| `translations/terms.zh-CN.json` | 肌群、器械、训练类别及通用术语 |
| `translations/exercises.zh-CN.json` | 自动生成的 876 个动作名称与逐步翻译映射 |
| `translations/exercises-manual.zh-CN.json` | 人工校对的完整动作步骤翻译 |
| `translations/exercise-name-overrides.zh-CN.json` | 复杂动作名称的人工译名 |
| `translations/exercise-name-tokens.zh-CN.json` | 动作名称组合词典 |
| `translations/instructions.zh-CN.json` | 高频重复教学句翻译 |
| `exercise-data.json` | 固定版本的动作数据库来源与 Commit |
| `runtime/localize.js` | WebView 文本节点、属性和动态 DOM 的翻译逻辑 |

动作翻译以原始 exercise ID 为键，不修改上游动作 ID、图片路径、枚举值或训练记录结构。尚未翻译的动作保留英文原文，不猜测、不破坏数据。

## 上游同步

GitHub Actions 每日检查上游 main。检测到新 Commit 时，更新 `upstream.json` 和独立的中文版 `scriptVersion`，并创建同步 PR。PR 合并后，构建流程先生成并验证 Scriptable 文件，再将新 bundle 与 `releases.json` 一起发布，避免应用内更新器先看到新版本号、却下载到旧脚本。

人工触发：Actions → Sync upstream → Run workflow。

## 许可与署名

Go2FGym 上游使用 MIT License；请保留上游作者版权声明和许可证。本仓库的汉化词典、构建脚本和本地化补丁按仓库 LICENSE 发布。动作数据来自 [free-exercise-db](https://github.com/yuhonas/free-exercise-db)，其数据集按 Public Domain / Unlicense 发布。具体归属以各上游仓库的许可证文件为准。

## 当前汉化范围

当前构建基于 Go2FGym 1.25.0，包含 237 条界面翻译、46 条肌群/器械/类别术语，以及 free-exercise-db 的 876/876 个动作中文名称。目前已覆盖 3738/3738 条教学步骤（100%），871 个有步骤的动作具备完整中文文本；其余动作原库无教学步骤。已有精修翻译保留，新增 2615 条步骤由开源英译中模型生成，尚待专业审校。主界面和常用桌面/锁屏 Widget 标签也已接入中文层。后续继续按动作类别完善剩余步骤，并人工校对少数专业动作译名。
