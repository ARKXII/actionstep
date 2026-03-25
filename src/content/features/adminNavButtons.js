"use strict";

function adminNavButtons(currentURL) {

  const isAdminPage =
    currentURL.includes("/setup/express-admin/index") ||
    currentURL.includes("/settings/general/system-preferences") ||
    currentURL.includes("/settings/workflow/overview") ||
    currentURL.includes("/workflowadmin/");

  if (isAdminPage) {
    navButtons();
  }
}

function navButtons() {

  log("QoL MAIN - Adding navigation buttons...");

  const navElement = document.getElementById("global-navigation");
  if (navElement) {
    const currentBgColor = window.getComputedStyle(navElement).backgroundColor;
    environmentcolor = currentBgColor;
  }

  const existingTop = document.getElementById('qol-nav-top-btn');
  if (existingTop) existingTop.remove();

  const existingBottom = document.getElementById('qol-nav-bottom-btn');
  if (existingBottom) existingBottom.remove();

  // TOP BUTTON
  const btnTop = document.createElement("button");
  btnTop.id = "qol-nav-top-btn";
  btnTop.textContent = "↑ Top";
  btnTop.style.cssText = `
    position: fixed;
    bottom: 35px;
    right: 20px;
    padding: 10px 15px;
    background-color: ${environmentcolor};
    color: ${whiteColor};
    border: none;
    border-radius: 5px;
    cursor: pointer;
    z-index: 1000;
  `;
  btnTop.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(btnTop);

  // BOTTOM BUTTON
  const btnBottom = document.createElement("button");
  btnBottom.id = "qol-nav-bottom-btn";
  btnBottom.textContent = "↓ Bottom";
  btnBottom.style.cssText = `
    position: fixed;
    bottom: 35px;
    right: 100px;
    padding: 10px 15px;
    background-color: ${environmentcolor};
    color: ${whiteColor};
    border: none;
    border-radius: 5px;
    cursor: pointer;
    z-index: 1000;
  `;
  btnBottom.onclick = () =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

  document.body.appendChild(btnBottom);
}