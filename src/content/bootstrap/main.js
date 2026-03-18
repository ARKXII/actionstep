"use strict";
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// TITLE:    QoL Admin MAIN - MAINLINE PROGRAM
/// PURPOSE:  runs on each page load, checks if extension and feature is enabled, then runs the relevant code for each feature.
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


// only one feature flag - its the main extension control. If one - run all features!
chrome.storage.sync.get({ QoL_Features: [] }, function (result) {
    const features = result.QoL_Features;

    // isExtensionEnabled - no need to check the others if the extension itself is not enabled.
    const Extension = isFeatureEnabledSync(features, 'EXTENSIONENABLED');
    //verboselogging = true;

    if (!Extension) {
        log(`QoL Admin MAIN - Extension is disabled - no scripts will run`);
    }
    else {
        // Check each feature and run if enabled
        log(`QoL MAIN - Extension is enabled - running active features`);
        log(`QoL MAIN - Environment detected: ${environment}`);  // We can add better filtering?

        // Run the feature-specific code here
        // BACKLOG - add checks based on url to run the right functions for the page we are on!

        result = environmentHeaderColor(currentURL, environment);
        if (result) {
            log(result);
        }

        result = clientfees(currentURL, environment);
        if (result) {
            log(result);
        }

        result = qollistviews(currentURL, environment);
        if (result) {
            log(result);
        }

        result = qolmergefields(currentURL, environment);
        if (result) {
            log(result);
        }

        result = qolintegrationmessages(currentURL, environment);
        if (result) {
            log(result);
        }

        result = extractTreeToJSON(currentURL, environment);
        if (result) {
            log(result);
        }

        result = pexalineitemsdeeplink(currentURL, environment);
        if (result) {
            log(result);
        }

        result = adminNavButtons(currentURL, environment);
        if (result) {
            log(result);
        }


    }

});