"use strict";

/// ---------------------------------------------------------------------------
/// TITLE:   QoL Admin Scripts - Header Colour
/// PURPOSE: Visually distinguish environments (Production = Red, Staging = Blue)
/// ---------------------------------------------------------------------------

async function initEnvironmentHeaderColor(environment) {
  const header = document.getElementById("global-navigation");
  if (!header) {
    return null;
  }

  try {
    const colors = await getEnvironmentColors();
    const environmentColor = resolveEnvironmentColor(environment, colors);

    if (!environmentColor) {
      return null;
    }

    applyHeaderColor(header, environmentColor);
    return environmentColor;
  } catch (error) {
    console.error("[QoL] Header color failed:", error);
    return null;
  }
}

/// ---------------- CONFIG ---------------- ///

async function getEnvironmentColors() {
  const DEFAULTS = {
    QoL_EnvironmentColour_Staging: "#1a6684",
    QoL_EnvironmentColour_Production: "#c90000"
  };

  const stored = await chrome.storage.sync.get(DEFAULTS);

  return {
    staging: stored.QoL_EnvironmentColour_Staging,
    production: stored.QoL_EnvironmentColour_Production
  };
}

/// ---------------- LOGIC ---------------- ///

function resolveEnvironmentColor(environment, colors) {
  switch (environment) {
    case "STAGING":
      return colors.staging;
    case "PRODUCTION":
      return colors.production;
    default:
      return null;
  }
}

/// ---------------- DOM ---------------- ///

function applyHeaderColor(headerElement, color) {
  // Avoid nuking existing styles
  headerElement.style.setProperty(
    "background-color",
    color,
    "important"
  );
}