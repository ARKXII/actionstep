"use strict";

function stickySideBar() {
    debugger;
  const sidebar = document.querySelector(".as-col--sidebar");
  const titleBar = document.getElementById("global-title-bar");
  const createNewFieldBtn = [...document.querySelectorAll("a.as-button--primary")]
    .find((el) => el.textContent.trim() === "Create new field");

  // Sidebar positioning
  if (!sidebar) {
    return "QoL - Sticky Sidebar: No sidebar element found.";
  }

  sidebar.style.position = "sticky";
  sidebar.style.top = "10px";
  sidebar.style.zIndex = "999";
  sidebar.style.float = "right";

  if (titleBar) {
    titleBar.after(sidebar);
  }

  if (!createNewFieldBtn) {
    console.warn("QoL - Sticky Sidebar: #createNewFieldBtn not found.");
  }

  // FIX 1: Track whether listeners have already been attached to avoid duplicates
  let listenersAttached = false;

  createNewFieldBtn?.addEventListener("click", () => {
    // Only attach listeners once, no matter how many times the button is clicked
    if (listenersAttached) return;

    const saveButton = document.querySelector("#saveBtn");
    const nameField =
      document.querySelector("#data_field_name") ||
      document.querySelector('input[name="data_field_name"]');

    console.log("Save button found:", !!saveButton);
    console.log("Name field found:", !!nameField);

    if (saveButton && nameField) {
      listenersAttached = true;

      console.log("Current name field value:", nameField.value);

      // FIX 2: Store the typed value on input (for tracking), but do NOT set
      // shouldScrollAfterReload here — only set it on save to avoid per-keystroke writes
      nameField.addEventListener("input", (e) => {
        const value = e.target.value.trim();
        console.log("Input event - storing:", value);
        localStorage.setItem("lastSearchText", value);
      });

      // FIX 3: Only set shouldScrollAfterReload on save click, not every keystroke
      saveButton.addEventListener("click", () => {
        const currentValue = nameField.value.trim();
        console.log("Save clicked - storing:", currentValue);
        if (currentValue) {
          localStorage.setItem("lastSearchText", currentValue);
          localStorage.setItem("shouldScrollAfterReload", "true");
          console.log(
            "Stored in localStorage:",
            localStorage.getItem("lastSearchText"),
          );
        }
      });
    } else {
      console.error("Could not find required elements");
      console.log("Available inputs:", document.querySelectorAll("input"));
      console.log("Available buttons:", document.querySelectorAll("button"));
    }
  });

  // FIX 4: Use MutationObserver to reliably detect when links appear in the DOM,
  // replacing the unreliable immediate call and the commented-out setTimeout retry
  function scrollToLinkAfterReload() {
    const shouldScroll = localStorage.getItem("shouldScrollAfterReload");
    if (shouldScroll !== "true") return;

    const storedText = localStorage.getItem("lastSearchText");
    if (!storedText) {
      localStorage.removeItem("shouldScrollAfterReload");
      return;
    }

    function findAndScrollToLink() {
      const dialogLinks = document.querySelectorAll("a.js-dialog-generic");
      for (const link of dialogLinks) {
        if (link.textContent.trim() === storedText) {
          link.scrollIntoView({ behavior: "smooth", block: "center" });

          link.style.transition = "background-color 0.3s";
          link.style.backgroundColor = "#fff3cd";
          setTimeout(() => {
            link.style.backgroundColor = "";
          }, 2000);

          console.log("Scrolled to link:", link);

          // Clear scroll flag once we've successfully scrolled
          localStorage.removeItem("shouldScrollAfterReload");

          // FIX 5: Also clean up lastSearchText to avoid stale data accumulating
          localStorage.removeItem("lastSearchText");

          observer.disconnect();
          return true;
        }
      }
      return false;
    }

    // Try immediately in case the links are already in the DOM
    if (findAndScrollToLink()) return;

    // Otherwise, watch for the links to be added dynamically
    const observer = new MutationObserver(() => {
      findAndScrollToLink();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    // Safety: stop observing after 10 seconds to avoid memory leaks
    setTimeout(() => {
      observer.disconnect();
      console.log(`QoL - Sticky Sidebar: Gave up looking for link "${storedText}" after 10s.`);
    }, 10000);
  }

  scrollToLinkAfterReload();

  return "QoL - Sticky Sidebar: Sidebar is now sticky.";
}

// Run the function
stickySideBar();