"use strict";

/* -------------------------------------------------------------------------- */
/* CONFIG                                                                     */
/* -------------------------------------------------------------------------- */

const DEFAULT_FEATURES = [
  {
    qolname: "EXTENSION ENABLED",
    featureSet: "Core",
    enabled: true,
    pagename: "Actionstep (All Pages)",
    comment: "Master toggle for all extension features.",
  },
];

const DEFAULT_COLORS = {
  QoL_EnvironmentColour_Production: "#c90000",
  QoL_EnvironmentColour_Staging: "#1a846d",
};

/* -------------------------------------------------------------------------- */
/* INIT                                                                       */
/* -------------------------------------------------------------------------- */

chrome.runtime.onInstalled.addListener(init);
chrome.runtime.onStartup.addListener(init);

async function init() {
  console.info("[QoL] Initializing extension...");

  await initializeFeatures();
  await initializeColors();

  const isEnabled = await getFeatureState("EXTENSION ENABLED");
  setBadgeText(isEnabled);
}

/* -------------------------------------------------------------------------- */
/* STORAGE INIT                                                               */
/* -------------------------------------------------------------------------- */

async function initializeFeatures() {
  const { QoL_Features = [] } = await chrome.storage.sync.get("QoL_Features");

  const merged = DEFAULT_FEATURES.map((defaultFeature) => {
    const existing = QoL_Features.find(
      (f) => f.qolname === defaultFeature.qolname,
    );
    return existing
      ? { ...defaultFeature, enabled: existing.enabled }
      : defaultFeature;
  });

  await chrome.storage.sync.set({ QoL_Features: merged });
  console.info("[QoL] Features initialized");
}

async function initializeColors() {
  const stored = await chrome.storage.sync.get(Object.keys(DEFAULT_COLORS));

  const missing = Object.keys(DEFAULT_COLORS).filter((key) => !(key in stored));

  if (missing.length > 0) {
    const toSet = {};
    missing.forEach((key) => (toSet[key] = DEFAULT_COLORS[key]));
    await chrome.storage.sync.set(toSet);
  }

  console.info("[QoL] Colors initialized");
}

/* -------------------------------------------------------------------------- */
/* STORAGE LISTENERS                                                          */
/* -------------------------------------------------------------------------- */

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;

  if (changes.QoL_Features) {
    handleFeatureListChange(
      changes.QoL_Features.oldValue || [],
      changes.QoL_Features.newValue || [],
    );
  }

  if (
    changes.QoL_EnvironmentColour_Staging ||
    changes.QoL_EnvironmentColour_Production
  ) {
    handleColorChange();
  }
});

/* -------------------------------------------------------------------------- */
/* FEATURE HANDLING                                                           */
/* -------------------------------------------------------------------------- */

function handleFeatureListChange(oldList, newList) {
  newList.forEach((newFeat) => {
    const oldFeat = oldList.find((f) => f.qolname === newFeat.qolname);

    if (!oldFeat || oldFeat.enabled !== newFeat.enabled) {
      onFeatureToggle(newFeat.qolname, newFeat.enabled);
    }
  });
}

function onFeatureToggle(name, enabled) {
  console.info(`[QoL] ${name} → ${enabled ? "ON" : "OFF"}`);

  if (name === "EXTENSION ENABLED") {
    setBadgeText(enabled);
  }

  // Future: route feature logic here
}

/* -------------------------------------------------------------------------- */
/* COLOR HANDLING                                                             */
/* -------------------------------------------------------------------------- */

function handleColorChange() {
  console.info("[QoL] Environment colors updated");

  // Future: broadcast to content scripts if needed
}

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

async function getFeatureState(name) {
  const { QoL_Features = [] } = await chrome.storage.sync.get("QoL_Features");
  const feature = QoL_Features.find((f) => f.qolname === name);
  return feature ? feature.enabled : true;
}

function setBadgeText(enabled) {
  chrome.action.setBadgeText({
    text: enabled ? "ON" : "OFF",
  });
}
