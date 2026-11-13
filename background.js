// Applies the user's settings from chrome.storage.local:
//   enabled - master switch
//   board   - lichess board colors: brown board, coordinates, highlights, move hints (css/board.css)
//   pieces  - cburnett pieces (css/pieces.css)
//   marks   - arrows, square marks and premoves in lichess colors (css/marks.css)
//   sounds  - lichess sounds (static "sounds" ruleset)
//   checkSound - "chesscom" (no redirect) or a lichess check sound: "robot" | "sfx" | "move"
//                (static "check-<name>" rulesets, at most one enabled, only while sounds are on)
// Stylesheets are registered dynamically so they can be unregistered.
// Changes take effect on the next page load (chess.com preloads its sounds once per page).

const DEFAULTS = { enabled: true, board: true, pieces: true, marks: true, sounds: true, checkSound: "chesscom" };
const SOUNDS_RULESET = "sounds";
const CHECK_RULESETS = { robot: "check-robot", sfx: "check-sfx", move: "check-move" };
const STYLES = {
  board: { id: "lichess-look-board", css: ["css/board.css"] },
  pieces: { id: "lichess-look-pieces", css: ["css/pieces.css"] },
  marks: { id: "lichess-look-marks", css: ["css/marks.css"] },
};
const LEGACY_CONTENT_SCRIPT_ID = "lichess-look"; // single stylesheet used before 1.0.0

async function getSettings() {
  const stored = await chrome.storage.local.get(null);
  // Before "pieces" existed, the "board" switch covered pieces too.
  if (stored.pieces === undefined && stored.board !== undefined) stored.pieces = stored.board;
  return { ...DEFAULTS, ...stored };
}

async function setStyle({ id, css }, on) {
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [id] });
  if (on && registered.length === 0) {
    await chrome.scripting.registerContentScripts([{
      id,
      css,
      matches: ["https://www.chess.com/*"],
      runAt: "document_start",
      allFrames: true,
    }]);
  } else if (!on && registered.length > 0) {
    await chrome.scripting.unregisterContentScripts({ ids: [id] });
  }
}

async function setSounds(on, checkSound) {
  const checkRuleset = on ? CHECK_RULESETS[checkSound] : undefined;
  const all = [SOUNDS_RULESET, ...Object.values(CHECK_RULESETS)];
  const enable = on ? [SOUNDS_RULESET, ...(checkRuleset ? [checkRuleset] : [])] : [];
  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: enable,
    disableRulesetIds: all.filter((id) => !enable.includes(id)),
  });
}

async function removeLegacy() {
  const legacy = await chrome.scripting.getRegisteredContentScripts({ ids: [LEGACY_CONTENT_SCRIPT_ID] });
  if (legacy.length > 0) await chrome.scripting.unregisterContentScripts({ ids: [LEGACY_CONTENT_SCRIPT_ID] });
}

async function apply(settings) {
  const on = {
    board: settings.enabled && settings.board,
    pieces: settings.enabled && settings.pieces,
    marks: settings.enabled && settings.marks,
    sounds: settings.enabled && settings.sounds,
  };
  await removeLegacy();
  await setStyle(STYLES.board, on.board);
  await setStyle(STYLES.pieces, on.pieces);
  await setStyle(STYLES.marks, on.marks);
  await setSounds(on.sounds, settings.checkSound);

  const off = !on.board && !on.pieces && !on.marks && !on.sounds;
  await chrome.action.setBadgeBackgroundColor({ color: "#777" });
  await chrome.action.setBadgeText({ text: off ? "off" : "" });
  await chrome.action.setTitle({
    title: `${chrome.i18n.getMessage("extName")} — ${chrome.i18n.getMessage(off ? "stateOff" : "stateOn")}`,
  });
}

// Serialize calls so overlapping events never register the same content script twice.
let queue = Promise.resolve();
function sync() {
  queue = queue
    .then(async () => apply(await getSettings()))
    .catch((err) => console.error("lichess-look: failed to apply settings", err));
  return queue;
}

chrome.runtime.onInstalled.addListener(sync);
chrome.runtime.onStartup.addListener(sync);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && Object.keys(changes).some((k) => k in DEFAULTS)) sync();
});
