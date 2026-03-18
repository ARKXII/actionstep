"use strict";
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// TITLE:    QoL Admin Scripts - integration messages
/// PURPOSE:  Improve Actionstep UI while reviewing technical messages from various integrations
/// AUTHOR:   Ian
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// CHANGES: 
///   Version      Date           Author          Comments            
///   0.0.0       Feb 2026        Ian             Created based on proof of concept
///   0.0.1       Mar 2026        Anna            Refactoring for ACE
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// To add a new features:
/// 
///--------------------------------------------------------------------------------------------------------------------------------------------------///
///   make the text areas big enough to show all content without needing to scroll - this is the main pain point when looking at the technical messages for integrations, as they often contain a lot of information and it is hard to read when you need to scroll through it. The details field can also be quite long, but the technical field is the main one that needs this.
///   main focus is the one called technical but there are 3 spare fields which cna be hidden if empty code1, code2, code3
///   
///--------------------------------------------------------------------------------------------------------------------------------------------------///

function qolintegrationmessages(currentURL, environment) {

    const integration = document.getElementById("integration");
    const details = document.getElementById("details");
    const technical = document.getElementById("technical");

    // current page has these items or it is not the right page:
    // no specific url pattern for this one as each integration uses different matters and
    // the UI is a generic "workflow/action/historic-data-collection-record-edit/" used for all multi-rows

    if (!integration || !technical || !details) {
        return false;
    }

    // 1. make text areas bigger
    technical.style.width = "800px";  // set width first as height needs to be set to auto to expand with the text, and if the width is too small it makes the height bigger as well. Setting width first means it will be the right size when we set the height to auto.
    technical.style.height = technical.scrollHeight + "px";

    details.style.width = "800px";
    details.style.height = details.scrollHeight + "px";

    // 2. hide the spare fields if empty
    // Get the input element by its ID
    var inputElement = document.getElementById("code1");

    // Check if the element exists and its value length is 0
    if (inputElement && inputElement.value.length === 0) {
        // Find the closest parent <tr> and hide it
        inputElement.closest("tr").style.display = "none";
    }

    // Get the input element by its ID
    var inputElement = document.getElementById("code2");

    // Check if the element exists and its value length is 0
    if (inputElement && inputElement.value.length === 0) {
        // Find the closest parent <tr> and hide it
        inputElement.closest("tr").style.display = "none";
    }

    // Get the input element by its ID
    var inputElement = document.getElementById("code3");

    // Check if the element exists and its value length is 0
    if (inputElement && inputElement.value.length === 0) {
        // Find the closest parent <tr> and hide it
        inputElement.closest("tr").style.display = "none";
    }

}