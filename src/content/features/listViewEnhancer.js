"use strict";

/**
 * ---------------------------------------------------------------------------
 * TITLE:   QoL Admin Scripts - Listviews
 * PURPOSE: Improve Actionstep UI while editing listviews
 * AUTHOR:  Joshua
 *
 * CHANGES:
 * Version  Date       Author  Comments
 * 0.0.0    Feb 2026   Joshua Created based on proof of concept
 * 0.0.1    Mar 2026   Anna    Refactoring for ACE
 * ---------------------------------------------------------------------------
 *
 * Opens up the lists of action types and steps and makes them easier to read
 * and copy for reference or sharing.
 *
 * Also adds a copy button to easily copy the selected options to clipboard
 * as a backup or to share with others.
 *
 * Especially useful for complex listviews with many steps.
 * ---------------------------------------------------------------------------
 */

function initListViewEnhancements(currentURL, environment) {
  const actionType = document.getElementById("action_type_id");
  const stepSelect = document.getElementById("action_type_step_number");

  // Ensure we're on a valid listview page and required elements exist
  const isValidListview = isListview(currentURL, environment);

  if (!actionType || !stepSelect || !isValidListview) {
    return false;
  }

  // Apply CSS class for expansion behavior
  actionType.classList.add("qol-listview-expansion");
  stepSelect.classList.add("qol-listview-expansion");

  // Collect selected option labels
  const selectedTexts = Array.from(stepSelect.selectedOptions).map(
    option => option.text
  );

  const content = selectedTexts.length
    ? selectedTexts.join("\n")
    : "No selections";

  // Create output container
  const textbox = document.createElement("div");
  textbox.innerHTML = `
    <pre>${content}</pre>
    <button type="button">Copy</button>
  `;

  try {
    let targetDiv = document.querySelector(".ActionTypeStepNumber");

    if (!targetDiv) {
      targetDiv = document.createElement("div");
      targetDiv.className = "ActionTypeStepNumber qol-action-step-number";

      if (!stepSelect.parentNode) {
        return false;
      }

      stepSelect.parentNode.insertBefore(
        targetDiv,
        stepSelect.nextSibling
      );
    }

    targetDiv.appendChild(textbox);

    log("Selected:", selectedTexts);
  } catch (error) {
    log(`error inserting textbox: ${error.message}`);
  }

  return true;
}
