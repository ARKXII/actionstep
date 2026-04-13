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

const featuresToCheck = [
    "QoL_EnvironmentColour",
    "QoL_AdminNavButtons",
    "QoL_ClientFees",
    "QoL_Listviews",
    "QoL_MergeFields",
    "QoL_getIDs",
    "QoL_IntegrationMessages",
    "QoL_workflowExtract",
    "QoL_PexaLink",
    "QoL_StickySidebar"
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
  const feature = featuresArray.find((ff) => ff.qolname === featureName);
  return feature ? feature.enabled : false;
}

async function getThemeColors() {
  const { QoL_EnvironmentColour_Staging, QoL_EnvironmentColour_Production } =
    await chrome.storage.sync.get({
      QoL_EnvironmentColour_Staging: "#1a6684",
      QoL_EnvironmentColour_Production: "#c90000",
    });

  return {
    stagingColor: QoL_EnvironmentColour_Staging,
    productionColor: QoL_EnvironmentColour_Production,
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

/// ---------------- MAIN EXECUTION ---------------- ///

chrome.storage.sync.get({
    "QoL_Features": []
}, async function (resultObj) {
  const features = resultObj.QoL_Features;

  const Extension = isFeatureEnabledSync(features, "EXTENSION ENABLED");

  if (!Extension) {
    log(`QoL Admin MAIN - Extension is disabled`);
    return;
  }

  log(`QoL MAIN - Extension enabled`);
  log(`QoL MAIN - Environment: ${environment}`);

  // --- Run features ---
  environmentcolor = await initEnvironmentHeaderColor?.(environment); // FIX: get environment color FIRST
  console.log('QoL MAIN - Environment color:', environmentcolor); 

  document.documentElement.style.setProperty("--background-color", environmentcolor);

  result = initAdminNavButtons(currentURL, environment);
  if (result) log(result);

  result = initClientFeeExporter?.(environment);
  if (result) log(result);

  result = initListViewEnhancements?.(currentURL, environment);
  if (result) log(result);

  result = initMergeFieldEditorEnhancer?.(currentURL, environment);
  if (result) log(result);

  result = initIntegrationMessageEnhancer?.();
  if (result) log(result);

  result = stickySideBar?.();
  if (result) log(result);

  result = initWorkflowExtractor?.(environmentcolor);
  if (result) log(result);

  result = initPexaLineItemsDeeplink?.(currentURL, environment);
  if (result) log(result);

  result = initAddShiftButtonsToAll?.();
  if (result) log(result);
});
