// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: download;

/*
  Go2FGym-CN 中文版安装器。
  从 Go2FGym-CN 仓库下载经过构建和校验的完整中文 Scriptable 脚本。
  再次运行可更新中文版；训练记录、动作库、设置和钥匙串数据沿用原版目录。
  https://github.com/biannian/Go2FGym-CN
*/

const APP_URL = "https://raw.githubusercontent.com/biannian/Go2FGym-CN/main/dist/Go2FGym-CN.js";
const APP_NAME = "Go2FGym-CN";
const APP_MARK = "const APP_ID = 'go2fgym'";

async function say(title, message, openLabel) {
  const a = new Alert();
  a.title = title;
  a.message = message;
  if (openLabel) a.addAction(openLabel);
  a.addCancelAction(openLabel ? "稍后" : "确定");
  return (await a.present()) === 0;
}

// 安装到当前安装器所在的 Scriptable 文件夹，兼容 iCloud 和本地脚本目录。
function scriptsFolder() {
  const here = module.filename;
  const dir = here.slice(0, here.lastIndexOf("/"));
  if (/\/Mobile Documents\//.test(here)) {
    try {
      const icloud = FileManager.iCloud();
      if (icloud.fileExists(here)) return { fm: icloud, dir };
    } catch (_) {}
  }
  return { fm: FileManager.local(), dir };
}

async function install() {
  const req = new Request(APP_URL);
  req.timeoutInterval = 30;
  let code;
  try {
    code = await req.loadString();
  } catch (e) {
    await say("下载失败", "请检查网络连接后重试。\n\n" + e.message);
    return;
  }
  const status = req.response && req.response.statusCode;
  if (status !== 200 || code.indexOf(APP_MARK) === -1) {
    await say("下载失败", "GitHub 返回 HTTP " + status + "。请稍后重试。");
    return;
  }

  const { fm, dir } = scriptsFolder();
  const path = fm.joinPath(dir, APP_NAME + ".js");
  const existed = fm.fileExists(path);
  if (existed) {
    if (fm.isFileStoredIniCloud(path) && !fm.isFileDownloaded(path)) await fm.downloadFileFromiCloud(path);
    if (fm.readString(path) === code) {
      if (await say(APP_NAME + " 已是最新版本", "当前安装的中文版已经是最新构建。", "打开中文版")) openApp();
      return;
    }
  }
  fm.writeString(path, code);
  const title = existed ? APP_NAME + " 已更新" : APP_NAME + " 已安装";
  const message = existed
    ? "中文版已更新。原有训练记录、动作库、设置和 AI 密钥会继续沿用。"
    : "中文版已添加到 Scriptable 脚本列表。首次启动请接受免责声明，并在 Wi-Fi 下下载动作库（约 36 MB，仅需一次）。";
  if (await say(title, message, "打开中文版")) openApp();
}

function openApp() {
  Safari.open("scriptable:///run/" + encodeURIComponent(APP_NAME));
}

await install();
