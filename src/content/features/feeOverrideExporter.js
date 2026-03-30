"use strict";

/// ---------------------------------------------------------------------------
/// TITLE:   QoL Admin Scripts - Global Fees & Client Fee Overrides
/// PURPOSE: Extract fee override data as pipe-delimited text for copying
/// AUTHOR:  Joshua
///
/// CHANGES:
/// Version  Date       Author  Comments
/// 0.0.0    Feb 2026   Joshua Created based on proof of concept
/// 0.0.1    Mar 2026   Anna    Refactoring for ACE
/// ---------------------------------------------------------------------------
///
/// Extracts fee data from a rate sheet override table in Actionstep, formats
/// it as pipe-delimited text, and injects a copyable textarea into the UI.
/// ---------------------------------------------------------------------------

function initClientFeeExporter(environmentColor) {
  const table = document.querySelector("table.as-subform");
  if (!table) {
    return false;
  }

  const data = [];
  const rows = table.querySelectorAll("tbody tr.js-subform-row");

  rows.forEach(row => {
    const rateNameInput = row.querySelector('input[name*="rate_name"]');
    if (!rateNameInput) {
      return;
    }

    const defaultRateInput = row.querySelector(
      'input[name*="default_rate"]'
    );
    const overrideRateInput = row.querySelector(
      'input[name*="override_rate"]'
    );
    const participantIdInput = row.querySelector(
      'input[name*="participant_id"]'
    );
    const rateIdInput = row.querySelector('input[name*="rate_id"]');

    data.push({
      "Rate Name": rateNameInput.value,
      "Default Rate": defaultRateInput ? defaultRateInput.value : "",
      "Override Rate": overrideRateInput ? overrideRateInput.value : "",
      "Participant ID": participantIdInput ? participantIdInput.value : "",
      "Rate ID": rateIdInput ? rateIdInput.value : ""
    });
  });

  console.info(`${qolname} - Client Fee Data:`, data);
  console.table(data);

  /// ---------------- CSV / PIPE FORMAT ---------------- ///

  const contactHeader = document.querySelector(
    ".contact-header__items h1"
  );

  const clientName = contactHeader
    ? contactHeader.textContent.trim()
    : "NO_H1_FOUND";

  const headers = [
    "Rate Name",
    "Default Rate",
    "Override Rate",
    "Participant ID",
    "Client Name"
  ];

  const csvLines = [
    headers.join("|"),
    ...data.map(row => {
      return headers
        .map(header => {
          if (header === "Client Name") {
            return `"${clientName.replace(/"/g, '""')}"`;
          }

          let value = row[header] || "<NULL>";

          if (
            value.includes("|") ||
            value.includes('"') ||
            value.includes("\n")
          ) {
            value = `"${value.replace(/"/g, '""')}"`;
          }

          return value;
        })
        .join("|");
    })
  ];

  const csvContent = csvLines.join("\n");

  /// ---------------- DOM INSERT ---------------- ///

  const container = document.createElement("div");
  container.id = "ratesheet-data";
  container.classList.add("qol-ratesheet-container");

  container.innerHTML = `
    <textarea
      id="ratesheet-textarea"
      class="qol-ratesheet-textarea"
    >${csvContent}</textarea>
  `;

  const targetDiv = document.querySelector(
    ".js-rate-sheet-override-elements"
  );

  if (targetDiv) {
    targetDiv.appendChild(container);
  } else {
    document.body.appendChild(container);
  }

  /// ---------------- COPY BUTTON ---------------- ///

  const copyButtonContainer = document.createElement("div");
  copyButtonContainer.innerHTML = `
    <button
      id="qol-copy-rate-sheet"
      type="button"
      class="qol-copy-rate-sheet"
    >
      Copy Rate Sheet Data
    </button>
  `;

  const copyButton = copyButtonContainer.querySelector("button");
  const textarea = container.querySelector("#ratesheet-textarea");

  copyButton.addEventListener("click", () => {
    textarea.select();
    document.execCommand("copy");

    const originalText = copyButton.textContent;
    copyButton.textContent = "Copied";

    setTimeout(() => {
      copyButton.textContent = originalText;
    }, 1500);
  });

  const headerTarget = document.querySelector(".as-subheader");
  if (headerTarget) {
    headerTarget.appendChild(copyButtonContainer);
  }
}