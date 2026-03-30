"use strict";

function initAdminNavButtons(currentURL, envColor) {
  if (!isAdminPage(currentURL)) {
    return;
  }

  log("Adding navigation buttons...");

  const navBackgroundColor = getNavBackgroundColor(envColor);
  renderNavButtons(navBackgroundColor);
}

/// ---------------- HELPERS ---------------- ///

function isAdminPage(url) {
  const adminPaths = [
    "/setup/express-admin/index",
    "/settings/general/system-preferences",
    "/settings/workflow/overview",
    "/workflowadmin/"
  ];

  return adminPaths.some(path => url.includes(path));
}

function getNavBackgroundColor(fallbackColor) {
  const navElement = document.getElementById("global-navigation");

  if (navElement) {
    return window.getComputedStyle(navElement).backgroundColor;
  }

  return fallbackColor || "#333"; // safe fallback
}

function removeExistingButtons() {
  const buttonIds = ["qol-nav-top-btn", "qol-nav-bottom-btn"];

  buttonIds.forEach(id => {
    const existingButton = document.getElementById(id);

    if (existingButton) {
      existingButton.remove();
    }
  });
}

function createButton({ id, label, rightOffset, onClick, backgroundColor }) {
  const button = document.createElement("button");

  button.id = id;
  button.textContent = label;
  button.onclick = onClick;

  button.classList.add("qol-nav-button", id === "qol-nav-top-btn" ? "qol-nav-top-btn" : "qol-nav-bottom-btn");

  // Keep only dynamic color in JS; all layout styles are in CSS
  button.style.backgroundColor = backgroundColor;
  button.style.right = `${rightOffset}px`;

  return button;
}

/// ---------------- RENDER ---------------- ///

function renderNavButtons(backgroundColor) {
  removeExistingButtons();

  const scrollToTopButton = createButton({
    id: "qol-nav-top-btn",
    label: "↑ Top",
    rightOffset: 20,
    backgroundColor,
    onClick: () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  const scrollToBottomButton = createButton({
    id: "qol-nav-bottom-btn",
    label: "↓ Bottom",
    rightOffset: 100,
    backgroundColor,
    onClick: () => {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
      });
    }
  });

  document.body.appendChild(scrollToTopButton);
  document.body.appendChild(scrollToBottomButton);
}