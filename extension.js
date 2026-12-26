const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const { connect } = require('./rpc');

const CLIENT_ID = '810516608442695700'; // app pública "Visual Studio Code" (VSCord)
const ASSETS = 'https://raw.githubusercontent.com/LeonardSSH/vscord/main/assets/icons/';
const ICONS = { lua: 'lua', js: 'js', ts: 'ts', jsx: 'jsx', tsx: 'ts', html: 'html', css: 'css', json: 'json', py: 'python' };
// CSS en azul (icono de discord-vscode) en vez del morado
const CSS_ICON = 'https://raw.githubusercontent.com/iCrawl/discord-vscode/master/assets/icons/css.png';
const img = name => name === 'css' ? CSS_ICON : `${ASSETS}${name}.png`;

let client, timer, retry, lastDir, stopped = false;
let sent = [], lastJson = '';
const start = Date.now();
const config = () => vscode.workspace.getConfiguration('uzenixPresence');
const fit = text => text.slice(0, 128).padEnd(2, ' ');

// Últimas dos carpetas: "carpeta / subcarpeta"
function folderLabel(uri) {
  const ws = vscode.workspace.getWorkspaceFolder(uri);
  const dir = path.dirname(uri.fsPath);
  const parts = ws
    ? [ws.name, ...path.relative(ws.uri.fsPath, dir).split(path.sep).filter(Boolean)]
    : [path.basename(dir)];
  return parts.slice(-2).join(' / ');
}

function repoUrl(uri) {
  let dir = uri.fsPath;
  while (dir !== path.dirname(dir)) {
    try {
      const git = fs.readFileSync(path.join(dir, '.git', 'config'), 'utf8');
      const match = git.match(/\[remote "origin"\][^\[]*?url\s*=\s*(\S+)/);
      if (!match) return null;
      const url = match[1]
        .replace(/^(?:ssh:\/\/)?git@([^:\/]+)[:\/]/, 'https://$1/')
        .replace(/\/\/[^\/@]+@/, '//')
        .replace(/\.git$/, '');
      return url.startsWith('https://') ? url : null;
    } catch { dir = path.dirname(dir); }
  }
  return null;
}

function buildActivity() {
  const editor = vscode.window.activeTextEditor;
  const doc = editor && ['file', 'vscode-remote'].includes(editor.document.uri.scheme) ? editor.document : null;
  const activity = { timestamps: { start } };

  const name = doc ? path.basename(doc.uri.fsPath) : '';
  if (doc) lastDir = folderLabel(doc.uri);

  // Con un archivo abierto: editando; sin archivo: idling
  if (doc) {
    activity.details = fit(`${lastDir} / ${name}`);
    activity.assets = {
      large_image: img(ICONS[path.extname(name).slice(1).toLowerCase()] || 'text'),
      large_text: fit(name),
      small_image: img('vscode'),
      small_text: 'Visual Studio Code'
    };
  } else {
    // Idling: solo la carpeta, teclado y luna
    activity.details = fit(lastDir || vscode.workspace.name || 'Idling');
    activity.assets = { large_image: img('idle-vscode'), large_text: 'Idling', small_image: img('idle'), small_text: 'Idling' };
  }

  const uri = doc ? doc.uri : vscode.workspace.workspaceFolders?.[0]?.uri;
  const url = config().get('repoButton') && uri ? repoUrl(uri) : null;
  if (url) activity.buttons = [{ label: 'View Repository', url }];
  return activity;
}

// Discord admite unos 5 cambios cada 20 s: se envía al momento mientras quede hueco
function update() {
  clearTimeout(timer);
  const now = Date.now();
  sent = sent.filter(t => now - t < 20000);
  const wait = sent.length < 5 ? 150 : 20000 - (now - sent[0]);
  timer = setTimeout(() => {
    if (!client?.ready) return;
    const activity = buildActivity();
    const json = JSON.stringify(activity);
    if (json === lastJson) return;
    lastJson = json;
    sent.push(Date.now());
    client.setActivity(activity);
  }, wait);
}

function login() {
  clearTimeout(retry);
  client?.destroy();
  client = undefined;
  if (stopped) return;
  client = connect(CLIENT_ID, c => { client = c; lastJson = ''; update(); }, () => { retry = setTimeout(login, 3000); });
}

function activate(context) {
  stopped = false;
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(update),
    vscode.workspace.onDidChangeWorkspaceFolders(update),
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('uzenixPresence')) update();
    })
  );
  login();
}

function deactivate() {
  stopped = true;
  clearTimeout(timer);
  clearTimeout(retry);
  client?.destroy();
}

module.exports = { activate, deactivate };
