const DEFAULTS = { enabled: true, board: true, pieces: true, marks: true, sounds: true, checkSound: "chesscom" };
const CHESS_TABS = { url: "https://www.chess.com/*" };
// Local previews only: the chess.com sound is not bundled, and the popup makes no network requests.
const CHECK_PREVIEWS = { robot: "Check-robot.mp3", sfx: "Check-sfx.mp3", move: "Move.mp3" };

const t = (key, ...subs) => chrome.i18n.getMessage(key, subs);
const $ = (id) => document.getElementById(id);

document.documentElement.lang = chrome.i18n.getUILanguage();
for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
for (const el of document.querySelectorAll("[data-i18n-title]")) el.title = t(el.dataset.i18nTitle);

const toggles = { enabled: $("enabled"), board: $("board"), pieces: $("pieces"), marks: $("marks"), sounds: $("sounds") };
const checkSound = $("checkSound");
const preview = $("preview");

function render(settings) {
  for (const [key, input] of Object.entries(toggles)) input.checked = settings[key];
  checkSound.value = settings.checkSound;
  $("parts").disabled = !settings.enabled;
  $("status").textContent = t(settings.enabled ? "stateOn" : "stateOff");

  const soundsOff = !settings.sounds;
  checkSound.disabled = soundsOff;
  $("check-row").classList.toggle("off", soundsOff);
  preview.disabled = soundsOff || !CHECK_PREVIEWS[settings.checkSound];
}

function readSettings() {
  const settings = Object.fromEntries(Object.entries(toggles).map(([key, input]) => [key, input.checked]));
  settings.checkSound = checkSound.value;
  return settings;
}

async function showPending() {
  const tabs = await chrome.tabs.query(CHESS_TABS);
  if (tabs.length === 0) return; // nothing open: the next chess.com page load picks the change up
  $("reload").textContent = tabs.length === 1 ? t("reloadOne") : t("reloadMany", String(tabs.length));
  $("pending").hidden = false;
}

async function save() {
  const settings = readSettings();
  render(settings);
  await chrome.storage.local.set(settings); // background.js applies it
  await showPending();
}

chrome.storage.local.get(null).then((stored) => {
  // Before "pieces" existed, the "board" switch covered pieces too (same rule as background.js).
  if (stored.pieces === undefined && stored.board !== undefined) stored.pieces = stored.board;
  render({ ...DEFAULTS, ...stored });
});

for (const input of Object.values(toggles)) input.addEventListener("change", save);
checkSound.addEventListener("change", save);

preview.addEventListener("click", () => {
  const file = CHECK_PREVIEWS[checkSound.value];
  if (file) new Audio(chrome.runtime.getURL(`assets/sounds/${file}`)).play();
});

$("reload").addEventListener("click", async () => {
  $("reload").disabled = true;
  const tabs = await chrome.tabs.query(CHESS_TABS);
  await Promise.all(tabs.map((tab) => chrome.tabs.reload(tab.id)));
  window.close();
});
