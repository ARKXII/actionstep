"use strict";
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// TITLE:    QoL Admin Scripts - Listviews
/// PURPOSE:  Improve Actionstep UI while editing listviews
/// AUTHOR:   Joshua
/// CHANGES: 
///   Version      Date           Author          Comments            
///   0.0.0       Feb 2026        Joshua          Created based on proof of concept
///   0.0.1       Mar 2026        Anna            Refactoring for ACE  
///   
///--------------------------------------------------------------------------------------------------------------------------------------------------///
///   Opens up the lists of action types and steps and makes them easier to read and copy for reference or sharing.
///   Also adds a copy button to easily copy the selected options to clipboard as a backup or to share with others.
///   This is especially useful for complex listviews with many steps, where the default select boxes can be cumbersome to navigate and reference.  
///--------------------------------------------------------------------------------------------------------------------------------------------------///


function qollistviews(currentURL, environment) {

  const actionType = document.getElementById("action_type_id");
  const stepSelect = document.getElementById("action_type_step_number");

  // current page has both these items or it is not the right page:
  // add should have specific pattern in URL
  const id = isListview(currentURL, environment);

  if (!actionType || !stepSelect || !isListview) {
    return false;
  }

  //navButtons();  // adding some extra nav buttons.


  //search for select elements
  //set select box height
  if (actionType) {
    actionType.style.width = "800px";
    actionType.style.height = actionType.scrollHeight + "px";
  }

  if (stepSelect) {
    stepSelect.style.width = "800px";
    stepSelect.style.height = stepSelect.scrollHeight + "px";
    const texts = Array.from(stepSelect.selectedOptions).map((o) => o.text);
    const content = texts.join("\n") || "No selections";

    //inject textbox with content
    const textbox = document.createElement("div");
    textbox.innerHTML = `<div style="margin:15px 0;padding:5px;"><textarea style="width:800px;height:auto;padding:8px;border:1px solid #ddd;font-family:Arial;font-size:14px" readonly>${content}</textarea><button type="button" onclick="this.previousElementSibling.select();document.execCommand('copy');this.textContent='Copied';setTimeout(()=>this.textContent='Copy',1500);return false" style="margin-top:8px;padding:6px 12px;background:#4CAF50;color:white;border:none;border-radius:3px;cursor:pointer">Copy</button></div>`;

    const targetDiv = document.querySelector(".ActionTypeStepNumber");
    try {
      if (targetDiv) {
        targetDiv.appendChild(textbox);
      } else {
        const newDiv = document.createElement("div");
        newDiv.className = "ActionTypeStepNumber";
        newDiv.style.cssText = "margin:20px 0";

        newDiv.appendChild(textbox);

        if (stepSelect.parentNode) {
          stepSelect.parentNode.insertBefore(newDiv, stepSelect.nextSibling);
        } else {
          return false;
        }
      }

      log("Selected:", texts);
    } catch (error) {
      msg = `error inserting textbox: ${error.message}`;
      log(msg);
    }
  }

  return true;
}
