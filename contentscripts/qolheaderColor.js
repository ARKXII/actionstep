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

function environmentHeaderColor(currentURL, environment) {
  // change header color to environment
  const header = document.getElementById("global-navigation");

  if (!header) {
    return false;
  }
  // get the  colours for staging and production from storage (or use defaults if not set)
  chrome.storage.sync.get({ QoL_EnvironmentColour_Staging: stagingColor, QoL_EnvironmentColour_Production: productionColor }).then((colors) => {
    stagingColor = colors.QoL_EnvironmentColour_Staging || stagingColor;
    productionColor = colors.QoL_EnvironmentColour_Production || productionColor;

    environmentcolor = environment === "STAGING" ? stagingColor : environment === "PRODUCTION" ? productionColor : null;

    // Update header color based on current environment and new color values

    header.style.cssText += `background-color: ${environmentcolor} !important;`;
return environmentcolor;
  });
}