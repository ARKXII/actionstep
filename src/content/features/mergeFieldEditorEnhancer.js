"use strict";

/// ---------------------------------------------------------------------------
/// TITLE:   QoL Admin Scripts - Merge Fields
/// PURPOSE: Improve Actionstep UI while editing calculated merge fields
/// AUTHOR:  Joshua
///
/// CHANGES:
/// Version  Date       Author  Comments
/// 0.0.0    Feb 2026   Joshua Created based on proof of concept
/// 0.0.1    Mar 2026   Anna    Refactoring for ACE
/// ---------------------------------------------------------------------------
///
/// While editing a merge field, make the calculation field larger for readability.
/// ---------------------------------------------------------------------------

function initMergeFieldEditorEnhancer(currentURL, environment) {
  // Merge field list page (buttons intentionally not added)
  const listPagePath = "settings/document-templates/merge-field-list";
  if (currentURL.includes(listPagePath)) {
    // navButtons(); // intentionally disabled
  }

  // Calculated merge field edit page
  const mergeFieldNameField = document.getElementById("merge_field_name");
  const calculationField = document.getElementById("calculation");
  const mergeFieldId = getMergeFieldId(currentURL, environment);

  if (!mergeFieldNameField || !calculationField || !mergeFieldId) {
    return false;
  }

  // Expand calculation textarea for easier editing
  calculationField.classList.add("qol-merge-field-calculation");

  return true;
}

/// ---------------- HELPERS ---------------- ///

function getMergeFieldId(currentURL, environment) {
  // Expected URL:
  // calculated-merge-field/edit?merge_field_id=12345

  const expectedPath =
    "calculated-merge-field/edit?merge_field_id=";

  if (!currentURL.includes(expectedPath)) {
    return false;
  }

  const lastEqualsIndex = currentURL.lastIndexOf("=");

  if (lastEqualsIndex === -1) {
    return false;
  }

  const mergeFieldId = currentURL.slice(lastEqualsIndex + 1);

  log(
    `Merge Field id: ${mergeFieldId} - identified successfully.`
  );

  return mergeFieldId;
}
``