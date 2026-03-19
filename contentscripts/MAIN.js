"use strict";
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// TITLE:    QoL Admin MAIN - MAINLINE PROGRAM
/// PURPOSE:  runs on each page load, checks if extension and feature is enabled, then runs the relevant code for each feature.
/// AUTHOR:   Ian
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// CHANGES: 
///   Version      Date           Author          Comments            
///   0.0.0       Mar 2026        Ian             Created based on proof of concept
///   0.0.1       Mar 2026        Anna            Merged init and main js
///   
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// To add a new features:
///
///---------------------------------------------------------------------------------------------------------------------------------------------------///

/// ---------------- GLOBALS ---------------- ///
let qolname = "";
let result = "";
let msg = "";
const verboselogging = true;

const currentURL = window.location.href;

let stagingColor = "#1a6684";
let productionColor = "#c90000";
let environmentcolor = null;

const environment = checkEnvironment(currentURL);

let darkgreyColor = "#666";
let bordergreyColor = "#ccc";
let offwhiteColor = "#f0f0f0";
let whiteColor = "#ffffff";
let greenColor = "#4CAF50";

const featuresToCheck = [
  "QoL_EnvironmentColour",
  "QoL_AdminNavButtons",
  "QoL_ClientFees",
  "QoL_Listviews",
  "QoL_MergeFields",
  "QoL_getIDs",
  "QoL_IntegrationMessages",
  "QoL_workflowExtract",
  "QoL_PexaLink"
];


/// ---------------- HELPERS ---------------- ///

function log(message) {
  if (verboselogging) {
    console.info(`${message}`);
  }
}

function checkEnvironment(currentURL) {
  const actionStepPattern =
    /^https:\/\/ap-southeast-2\.actionstep(staging)?\.com\//;
  const match = currentURL.match(actionStepPattern);
  if (!match) return false;
  return match[1] === "staging" ? "STAGING" : "PRODUCTION";
}

function isFeatureEnabledSync(featuresArray, featureName) {
  const feature = featuresArray.find(ff => ff.qolname === featureName);
  return feature ? feature.enabled : false;
}

async function getThemeColors() {
  const { QoL_EnvironmentColour_Staging, QoL_EnvironmentColour_Production } =
    await chrome.storage.sync.get({
      QoL_EnvironmentColour_Staging: "#1a6684",
      QoL_EnvironmentColour_Production: "#c90000"
    });

  return {
    stagingColor: QoL_EnvironmentColour_Staging,
    productionColor: QoL_EnvironmentColour_Production
  };
}


/// ---------------- PAGE HELPERS ---------------- ///

function isListview(currentURL) {
  const URLcontains = "list/edit/user_list_id/";
  if (currentURL.includes(URLcontains)) {
    const lastIndex = currentURL.lastIndexOf("/");
    return currentURL.slice(lastIndex + 1);
  }
  return false;
}

function isWorkflowPAge() {
  const URLcontains = "workflowadmin/step-tree/index?action_type_id=";
  if (currentURL.includes(URLcontains)) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("action_type_id");
  }
  return false;
}


/// ---------------- NAV BUTTONS ---------------- ///

function adminNavButtons(currentURL) {

  const isAdminPage =
    currentURL.includes("/setup/express-admin/index") ||
    currentURL.includes("/settings/general/system-preferences") ||
    currentURL.includes("/settings/workflow/overview") ||
    currentURL.includes("/workflowadmin/");

  if (isAdminPage) {
    navButtons();
  }
}

function navButtons() {

  log("QoL MAIN - Adding navigation buttons...");

  const navElement = document.getElementById("global-navigation");
  if (navElement) {
    const currentBgColor = window.getComputedStyle(navElement).backgroundColor;
    environmentcolor = currentBgColor;
  }

  const existingTop = document.getElementById('qol-nav-top-btn');
  if (existingTop) existingTop.remove();

  const existingBottom = document.getElementById('qol-nav-bottom-btn');
  if (existingBottom) existingBottom.remove();

  // TOP BUTTON
  const btnTop = document.createElement("button");
  btnTop.id = "qol-nav-top-btn";
  btnTop.textContent = "↑ Top";
  btnTop.style.cssText = `
    position: fixed;
    bottom: 35px;
    right: 20px;
    padding: 10px 15px;
    background-color: ${environmentcolor};
    color: ${whiteColor};
    border: none;
    border-radius: 5px;
    cursor: pointer;
    z-index: 1000;
  `;
  btnTop.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(btnTop);

  // BOTTOM BUTTON
  const btnBottom = document.createElement("button");
  btnBottom.id = "qol-nav-bottom-btn";
  btnBottom.textContent = "↓ Bottom";
  btnBottom.style.cssText = `
    position: fixed;
    bottom: 35px;
    right: 100px;
    padding: 10px 15px;
    background-color: ${environmentcolor};
    color: ${whiteColor};
    border: none;
    border-radius: 5px;
    cursor: pointer;
    z-index: 1000;
  `;
  btnBottom.onclick = () =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

  document.body.appendChild(btnBottom);
}


/// ---------------- MAIN EXECUTION ---------------- ///

chrome.storage.sync.get({ QoL_Features: [] }, async function (resultObj) {

  const features = resultObj.QoL_Features;

  const Extension = isFeatureEnabledSync(features, 'EXTENSIONENABLED');

  if (!Extension) {
    log(`QoL Admin MAIN - Extension is disabled`);
    return;
  }

  log(`QoL MAIN - Extension enabled`);
  log(`QoL MAIN - Environment: ${environment}`);

  // ✅ FIX: get environment color FIRST
  const envColor = await environmentHeaderColor?.(currentURL, environment);

  // keep global for legacy usage
  environmentcolor = envColor;

  // --- Run features ---
  result = clientfees?.(currentURL, environment);
  if (result) log(result);

  result = qollistviews?.(currentURL, environment);
  if (result) log(result);

  result = qolmergefields?.(currentURL, environment);
  if (result) log(result);

  result = qolintegrationmessages?.(currentURL, environment);
  if (result) log(result);

  // ✅ PASS COLOR HERE
  result = extractTreeToJSON?.(currentURL, environment, envColor);
  if (result) log(result);

  result = pexalineitemsdeeplink?.(currentURL, environment);
  if (result) log(result);

  result = adminNavButtons(currentURL, environment);
  if (result) log(result);

});