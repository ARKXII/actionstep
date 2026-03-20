"use strict";
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// TITLE:    QoL Admin Scripts - headercolour
/// PURPOSE:  Clearly show when we are using production system by making primary navigation RED and staging BLUE
/// AUTHOR:   Joshua
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// CHANGES: 
///   Version      Date           Author          Comments            
///   0.0.0       Feb 2026        Joshua          Created based on proof of concept
///   0.0.1       Mar 2026        Anna            Refactoring for ACE
///   
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// To add a new features:
///  
///---------------------------------------------------------------------------------------------------------------------------------------------------///

async function environmentHeaderColor(currentURL, environment) {
  const header = document.getElementById("global-navigation");

  if (!header) {
    return null;
  }

  try {
    // Get colors from storage (with defaults)
    const colors = await chrome.storage.sync.get({ 
      QoL_EnvironmentColour_Staging: "#1a6684", 
      QoL_EnvironmentColour_Production: "#c90000"
    });

    const stagingColor =
      colors.QoL_EnvironmentColour_Staging || "#1a6684";
    const productionColor =
      colors.QoL_EnvironmentColour_Production || "#c90000";

    // Determine environment color
    const environmentcolor =
      environment === "STAGING"
        ? stagingColor
        : environment === "PRODUCTION"
        ? productionColor
        : null;

    // Apply header color
    if (environmentcolor) {
      header.style.cssText += `background-color: ${environmentcolor} !important;`;
    }

    // Return it so MAIN.js can pass it to other scripts
    return environmentcolor;

  } catch (err) {
    console.error("QoL Header Color - Failed to load colors:", err);
    return null;
  }
}