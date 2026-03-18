"use strict";
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// TITLE:    QoL Admin Scripts - initialisation
/// PURPOSE:  Declare common functions - mostly for feature flags and config values, and any other functions that need to be shared across multiple content scripts.
/// AUTHOR:   Ian
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// CHANGES: 
///   Version      Date           Author          Comments            
///   0.0.0       Mar 2026        Ian             Created based on proof of concept
///   0.0.1       Mar 2026        Anna            Refactoring for ACE
///   
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// To add a new features:
///
///---------------------------------------------------------------------------------------------------------------------------------------------------///

let qolname = "";
let result = "";
let msg = "";
const verboselogging = true; // lots of console.logging in the code for now to help with development and testing - can turn this off later when we want to reduce noise in the console. We can also use this for users if we want to add a debug mode in the future.

const currentURL = window.location.href;

let stagingColor = "#1a6684";
let productionColor = "#c90000";
let environmentcolor = null; // rgb(1, 45, 37)
//getTheColorsASYNC();

const environment = checkEnvironment(currentURL); // returns staging or production or false if not on actionstep - we can use this in future for better error handling and to stop scripts running on non-actionstep pages.
//let environmentcolor = null; // set in environmentHeaderColor function based on environment and stored config values - we need to declare this here so it can be used in multiple functions and updated when the config values change without needing to read from storage multiple times. We can update this in the storage change listener in background.js and then it will be available for all features that need it without needing to read from storage again in the content script.
//environmentcolor = environment === "STAGING" ? stagingColor : environment === "PRODUCTION" ? productionColor : null;

// other default colors so set elsewhere
let darkgreyColor = "#666";
let bordergreyColor = "#ccc";
let offwhiteColor = "#f0f0f0";
let whiteColor = "#ffffff";
let greenColor = "#4CAF50";

/// list supported features here - this is used to check which features to run on each page load, and can be used for error handling and logging. We can also use this to build the options page in the future if we want to get fancy and not hardcode the features there. 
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
///


///-------helper functions--------------------------------------------------------------------------------------------------------------------------------///

async function getTheColorsASYNC() {
  const { stagingColor, productionColor } = await getThemeColors();
  console.log("Using staging color:", stagingColor); // Outputs: #1a6684
  console.log("Using production color:", productionColor); // Outputs: #c90000

}

// get theme colours 
async function getThemeColors() {
  // Use an object to define default values (e.g., hex codes)
  const { QoL_EnvironmentColour_Staging, QoL_EnvironmentColour_Production } = await chrome.storage.sync.get({
    QoL_EnvironmentColour_Staging: "#1a6684", // default green.
    QoL_EnvironmentColour_Production: "#c90000" // default red.
  });

  console.log('Staging:', QoL_EnvironmentColour_Staging);
  console.log('Production:', QoL_EnvironmentColour_Production);
  return { stagingColor: QoL_EnvironmentColour_Staging, productionColor: QoL_EnvironmentColour_Production };
}



// for console logging - only create logs/info if verbose is truelude
function log(message) {
  if (verboselogging) {
    console.info(`${message}`);
  }
}

// always used
function checkEnvironment(currentURL) {
  const actionStepPattern =
    /^https:\/\/ap-southeast-2\.actionstep(staging)?\.com\//;
  const match = currentURL.match(actionStepPattern);
  let environment = match[1] === "staging" ? "STAGING" : "PRODUCTION";
  if (!match) return false;
  return environment;
}

// Synchronous helper function
function isFeatureEnabledSync(featuresArray, featureName) {
  const feature = featuresArray.find(ff => ff.qolname === featureName);
  return feature ? feature.enabled : false;
}

// not used
async function getStorageData() {
  const result = await chrome.storage.sync.get({ QoL_Features: [] });
  return result.QoL_Features;
}


// BOTH EXTENSION AND FEATURE MUST BE ENABLED FOR THE FEATURE TO WORK
/// Function to check if EXTENSION AND feature are both enabled - NOT USED
async function CheckEnabled(featureName) {
  // Call sync storage once
  const result = await chrome.storage.sync.get({ QoL_Features: [] });
  const features = result.QoL_Features;

  // Pass retrieved data to helpers
  const Extension = isFeatureEnabledSync(features, 'EXTENSIONENABLED');
  const Feature = isFeatureEnabledSync(features, featureName);

  return Extension && Feature; // boolean - both must be true for the feature to be enabled
}

/// Function to check if a feature is enabled - NOT USED
async function isExtensionEnabled(featureName) {
  const result = await chrome.storage.sync.get([featureName]);
  log('Value currently is ' + result[featureName]);
  // Returns true unless explicitly set to false
  return result[featureName] !== false;
}


/// ----- Actionstep Admin page filters --------------------------------------------------------------------------
function isListview(currentURL, environment) {
  // currentURL should include 
  /// -------------------- listviews of different types
  /// listview id         :  /settings/actions-list/edit/user_list_id/xxxx
  /// timeentry           :  /settings/time-entry-list/edit/user_list_id/xxxx
  /// tasklist            :  /settings/tasks-list/edit/user_list_id/xxxx
  /// Disbursements       :  /settings/disbursements-list/edit/user_list_id/xxxx
  /// Custom Participants :  /settings/participants-list/edit/user_list_id/xxxx
  /// appointments lists  :  /settings/appointments-list/edit/user_list_id/xxxx
  const text = currentURL;
  const URLcontains = "list/edit/user_list_id/";
  const isThisAListView = text.includes(URLcontains); // Returns true
  if (isThisAListView) {
    const lastIndex = currentURL.lastIndexOf("/");
    // Check if a slash was found to handle cases with no slashes
    if (lastIndex === -1) {
      // If no slash, the whole string is the result
    }
    else {
      // Otherwise, slice the string from the character after the last slash
      const listviewid = currentURL.slice(lastIndex + 1); // Output: 12345
      return listviewid;
    }
  } else {
    return false;
  }
}


function isWorkflowPAge() {
  // currentURL should include 
  /// workflow editor page: /workflowadmin/step-tree/index?action_type_id=xxxx    
  const text = currentURL;
  const URLcontains = "workflowadmin/step-tree/index?action_type_id=";
  const isThisAWorkflowPage = text.includes(URLcontains); // Returns true
  if (isThisAWorkflowPage) {
    const urlParams = new URLSearchParams(window.location.search);
    const actionTypeId = urlParams.get("action_type_id");
    return actionTypeId;
  } else {
    return false;
  }
}

/// --- navigations ---------------------------------------------------------

//-- back to top and bottom - for use in the sometimes very long pages in actionstep admin 

function adminNavButtons(currentURL, environment) {

  // first pass - these are the admin main menu pages only.
  const isAdminPage1 =
    currentURL.includes("/setup/express-admin/index") ||
    currentURL.includes("/settings/general/system-preferences") ||
    currentURL.includes("/settings/workflow/overview") ||
    currentURL.includes("setup/billing-settings/edit") ||
    currentURL.includes("/trust-accounting/admin/index") ||
    currentURL.includes("/setup/login/overview") ||
    currentURL.includes("/setup/third-party/index") ||
    currentURL.includes("/setup/email/index") ||
    currentURL.includes("/setup/document-assembly/index") ||
    currentURL.includes("/settings/user-list/index") ||
    currentURL.includes("/settings/participant/divisions-list") ||
    currentURL.includes("/settings/accounting/index") ||
    currentURL.includes("/setup/misc/index");



  if (isAdminPage1) {
    //console.log(currentURL);
    navButtons();
  } else {
    // second pass - more detailed pages
    const isAdminPage2 =
      currentURL.includes("/setup/express-admin/index") ||
      currentURL.includes("/workflowadmin/action-type/edit") ||
      currentURL.includes("/workflowadmin/action-type/index") ||
      currentURL.includes("/workflowadmin/step-tree/index") ||
      currentURL.includes("/workflowadmin/data-collections/index") ||
      currentURL.includes("/workflowadmin/document-template/list") ||
      currentURL.includes("/workflowadmin/folder/index") ||
      currentURL.includes("/workflowadmin/folder/index") ||
      currentURL.includes("/workflowadmin/email-template/list") ||
      currentURL.includes("/settings/tasks-list/") ||
      currentURL.includes("/settings/actions-list/") ||
      currentURL.includes("/settings/disbursements-list/") ||
      currentURL.includes("/settings/participant-type/list") ||
      currentURL.includes("/settings/appointments-list/") ||
      currentURL.includes("/settings/time-entry-list/") ||
      currentURL.includes("/workflowadmin/wiki/index") ||
      currentURL.includes("/workflowadmin/related-action-type/index");

    if (isAdminPage2) {
      navButtons();
    }
  }
}

function navButtons() {

  log("QoL MAIN - Adding navigation buttons...");
  // add an id to each button and dont add it twice!?

// quick way - ?
//const environmentcolor = document.getElementById("global-navigation").style.background-color; // set to the current header color if it exists, otherwise use the environment color based on stored config values - this is to ensure we are using the correct color for the environment even if the storage values have not been read yet or are not set for some reason. We can update this in the storage change listener in background.js when the colors are updated in the popup so it will always be correct and we can avoid having to read from storage multiple times in the content script which can cause performance issues.  
const navElement = document.getElementById("global-navigation");
  if (navElement) {
    // 3. GET the current color using getComputedStyle
    const currentBgColor = window.getComputedStyle(navElement).backgroundColor;
    console.log("Current Nav Color:", currentBgColor);
     environmentcolor = currentBgColor;
  }

console.log("Current environment color:", environmentcolor);


  const btn = document.getElementById('qol-nav-top-btn');
  if (btn) {
    btn.remove();
  }

  const btn2 = document.getElementById('qol-nav-bottom-btn');
  if (btn2) {
    btn2.remove();
  }


  if (document.getElementById("qol-nav-top-btn") === null) {
    const btn1 = document.createElement("button");
    btn1.id = "qol-nav-top-btn";
    btn1.textContent = "\u2191 Top";
    btn1.style.position = "fixed";
    btn1.style.bottom = "35px";
    btn1.style.right = "20px";
    btn1.style.padding = "10px 15px";
    btn1.style.backgroundColor = `${environmentcolor}`; // use environment color for buttons
    btn1.style.color = `${whiteColor}`;
    btn1.style.border = "none";
    btn1.style.borderRadius = "5px";
    btn1.style.cursor = "pointer";
    btn1.style.zIndex = "1000";

    btn1.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.body.appendChild(btn1);
  }


  if (document.getElementById("qol-nav-bottom-btn") === null) {
    const btn2 = document.createElement("button");
    btn2.id = "qol-nav-bottom-btn";
    btn2.textContent = "\u2193 Bottom";
    btn2.style.position = "fixed";
    btn2.style.bottom = "35px";
    btn2.style.right = "100px";
    btn2.style.padding = "10px 15px";
    btn2.style.backgroundColor = `${environmentcolor}`; // use environment color for buttons
    btn2.style.color = `${whiteColor}`;
    btn2.style.border = "none";
    btn2.style.borderRadius = "5px";
    btn2.style.cursor = "pointer";
    btn2.style.zIndex = "1000";

    btn2.addEventListener("click", () => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    });
    document.body.appendChild(btn2);
  }
}


///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// END OF FILE
///---------------------------------------------------------------------------------------------------------------------------------------------------/// 