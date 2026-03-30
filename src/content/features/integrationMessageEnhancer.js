"use strict";

/// ---------------------------------------------------------------------------
/// TITLE:   QoL Admin Scripts - Integration Messages
/// PURPOSE: Improve Actionstep UI while reviewing integration technical messages
/// AUTHOR:  Ian
///
/// CHANGES:
/// Version  Date       Author  Comments
/// 0.0.0    Feb 2026   Ian     Created based on proof of concept
/// 0.0.1    Mar 2026   Anna    Refactoring for ACE
/// ---------------------------------------------------------------------------
///
/// Makes text areas large enough to display full content without scrolling.
/// Hides unused code fields (code1, code2, code3) when empty.
/// ---------------------------------------------------------------------------

function initIntegrationMessageEnhancer() {
  const integrationField = document.getElementById("integration");
  const detailsField = document.getElementById("details");
  const technicalField = document.getElementById("technical");

  // Ensure this is the correct page
  if (!integrationField || !technicalField || !detailsField) {
    return false;
  }

  /// ---------------- TEXTAREA RESIZE ---------------- ///

  technicalField.classList.add("qol-large-textarea");
  detailsField.classList.add("qol-large-textarea");

  /// ---------------- HIDE EMPTY CODE FIELDS ---------------- ///

  ["code1", "code2", "code3"].forEach(fieldId => {
    const input = document.getElementById(fieldId);
    if (input && input.value.length === 0) {
      const row = input.closest("tr");
      if (row) {
        row.classList.add("qol-hidden-row");
      }
    }
  });

  return true;
}