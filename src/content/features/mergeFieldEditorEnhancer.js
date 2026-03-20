"use strict";
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// TITLE:    QoL Admin Scripts - mergefields
/// PURPOSE:  Improve Actionstep UI while editing mergefields
/// AUTHOR:   Joshua
/// CHANGES: 
///   Version      Date           Author          Comments            
///   0.0.0       Feb 2026        Joshua          Created based on proof of concept
///   0.0.1       Mar 2026        Anna            Refactoring for ACE  
///   
///--------------------------------------------------------------------------------------------------------------------------------------------------///
///   While editing a merge field, make the php editing fields bigger, add a copy button?
///     
///--------------------------------------------------------------------------------------------------------------------------------------------------///

function qolmergefields(currentURL, environment) {

// the menu page for merge fields is quite long - add some buttons:
const URLcontains = "settings/document-templates/merge-field-list";
if (currentURL.includes(URLcontains)) {
  // navButtons();  // adding some extra nav buttons.
  // not needed - page limited to 100 rows already.
} 



  // current page has both these items or it is not the right page:
  // add should have specific pattern in URL calculated-merge-field/edit?merge_field_id=8666
  const mergefieldname = document.getElementById("merge_field_name");
  const calculation = document.getElementById("calculation");
  const id = isMergeField(currentURL, environment);

  if (!mergefieldname || !calculation || !id) {
    return false;
  }

  // navButtons();  // adding some extra nav buttons.


    // 1. make text areas bigger
    calculation.style.width = "800px";  // set width first as height needs to be set to auto to expand with the text, and if the width is too small it makes the height bigger as well. Setting width first means it will be the right size when we set the height to auto.
    calculation.style.height = calculation.scrollHeight + "px";

}

function isMergeField(currentURL, environment) {
  // currentURL should include:  calculated-merge-field/edit?merge_field_id=
  const text = currentURL;
  const URLcontains = "calculated-merge-field/edit?merge_field_id=";
      const isThisAMergeField = text.includes(URLcontains); // Returns true
  if (isThisAMergeField) {
    const lastIndex = currentURL.lastIndexOf("=");
    // Check if a = was found to handle cases with no =
    if (lastIndex === -1) {
      // If no =, the whole string is the result
    }
    else {
      // Otherwise, slice the string from the character after the last =
      const mergefieldid = currentURL.slice(lastIndex + 1); // Output: 12345
      log(`Merge Field id: ${mergefieldid} - updated completed successfully.`);
      return mergefieldid;
    }
  } else {
    return false;
  }
}