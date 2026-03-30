"use strict";

/// ---------------------------------------------------------------------------
/// TITLE:   QoL Admin Scripts - PEXA Line Item Deeplink
/// PURPOSE: Place a deeplink to PEXA on the PEXA Financial Line Items screen
/// AUTHOR:  Ian
///
/// CHANGES:
/// Version  Date       Author  Comments
/// 0.0.0    Mar 2026   Ian     Created based on proof of concept
/// 0.0.1    Mar 2026   Anna    Refactoring for ACE
/// ---------------------------------------------------------------------------

function initPexaLineItemsDeeplink(currentURL, environment) {
  const reportNameElement = document.getElementById("report_name");

  if (!reportNameElement) {
    return false;
  }

  const reportTitle = reportNameElement.textContent || "";

  if (!reportTitle.includes("NEW PEXA Financial Line Items")) {
    return false;
  }

  console.log("Report name:", reportTitle);

  let attempts = 0;
  const maxAttempts = 5;
  let matches = [];

  const watcher = setInterval(() => {
    attempts++;
    console.log(
      `Attempt ${attempts}/${maxAttempts}: Searching for PEXA ID...`
    );

    matches = findPexaIds();

    if (matches.length > 0) {
      clearInterval(watcher);

      const pexaId = matches[0];
      const deeplinkUrl = buildDeeplinkUrl(pexaId, environment);

      createDeeplinkButton(deeplinkUrl, pexaId);

      if (matches.length > 1) {
        console.warn(
          `⚠️ Multiple PEXA IDs found (${matches.length}). Using first: ${pexaId}`
        );
      }
    } else if (attempts >= maxAttempts) {
      console.warn(
        "❌ Timed out: PEXA ID not found after 5 seconds."
      );
      clearInterval(watcher);
    }
  }, 1000);

  return true;
}

/// ---------------- PEXA SEARCH ---------------- ///

function findPexaIds() {
  const results = [];
  const pexaRegex = /PEXA\d{9}/;

  function searchNode(root) {
    if (!root) return;

    root.querySelectorAll("td").forEach(td => {
      const text = td.textContent
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        .trim();

      const match = text.match(pexaRegex);
      if (match) {
        results.push(match[0]);
      }
    });

    root.querySelectorAll("iframe").forEach(iframe => {
      try {
        searchNode(
          iframe.contentDocument ||
            iframe.contentWindow.document
        );
      } catch (_) {
        // Ignore cross-origin frames
      }
    });

    root.querySelectorAll("*").forEach(el => {
      if (el.shadowRoot) {
        searchNode(el.shadowRoot);
      }
    });
  }

  searchNode(document);

  return [...new Set(results)];
}

/// ---------------- BUTTON ---------------- ///

function createDeeplinkButton(deeplinkUrl, pexaId) {
  const PEXA_PURPLE = "#92257f";

  const button = document.createElement("button");
  button.textContent = `🔗 ${pexaId}`;
  button.classList.add("qol-pexa-button");

  button.onclick = () => {
    window.open(deeplinkUrl, "_blank");
  };

  const header = document.getElementById("report_name");
  if (header) {
    header.insertAdjacentElement("beforeend", button);
  }
}

/// ---------------- CONTEXT ---------------- ///

function getMatterType() {
  const typeHeader = document.querySelector("h2.Type");
  if (!typeHeader) {
    return null;
  }

  const headerText = typeHeader.textContent.toLowerCase();

  if (headerText.includes("discharge")) {
    return "Discharge";
  }

  if (headerText.includes("finance")) {
    return "Finance";
  }

  return null;
}

function buildDeeplinkUrl(pexaId, environment) {
  const baseUrl =
    environment === "STAGING"
      ? "https://api-tst.pexalabs.com.au/pexa_web/dl/workspaces/"
      : "https://api.pexa.com.au/pexa_web/dl/workspaces/";

  const matterType = getMatterType();

  const role =
    matterType === "Discharge"
      ? "?role=Mortgagor on title"
      : "?role=Incoming Mortgagee";

  return `${baseUrl}${pexaId}${role}`;
}
