"use strict";

/// ---------------------------------------------------------------------------
/// TITLE:   QoL Admin Scripts - Workflow Extractor
/// PURPOSE: Extract workflow tree and present it as JSON / CSV
/// AUTHOR:  Joshua
///
/// CHANGES:
/// Version  Date       Author  Comments
/// 0.0.0    Feb 2026   Joshua Created based on proof of concept
/// 0.0.1    Mar 2026   Anna    Refactoring for ACE
/// ---------------------------------------------------------------------------

function initWorkflowExtractor(environmentColor) {
  // Ensure this is a workflow step tree page and extract matter ID
  const matterId = isWorkflowPAge();
  if (!matterId) {
    return false;
  }

  const matterNameElement = document.querySelector(
    ".as-breadcrumbs li:last-child b",
  );

  const matterName = matterNameElement ? matterNameElement.textContent : "";

  log(
    `Workflow Extractor - Matter ID: ${matterId}, Matter Name: ${matterName} - identified.`,
  );

  const treeContainer = document.querySelector(".js-tree-container");
  if (!treeContainer) {
    return false;
  }

  /// ---------------- TREE EXTRACTION ---------------- ///

  function extractNode(liElement) {
    const anchor = liElement.querySelector("a.jstree-anchor");
    const idSpan = anchor ? anchor.querySelector("span[title]") : null;

    const nodeName = idSpan ? idSpan.textContent.trim() : "";
    const nodeId = liElement.id;

    const node = {
      matterId,
      matterName,
      id: nodeId,
      name: nodeName,
      children: [],
    };

    const childList = liElement.querySelector(":scope > ul");
    if (!childList) {
      return node;
    }

    const childItems = childList.querySelectorAll(":scope > li");
    childItems.forEach((childItem) => {
      const childNode = extractNode(childItem);
      if (childNode) {
        node.children.push(childNode);
      }
    });

    return node;
  }

  const treeData = [];

  const topLevelLists = treeContainer.querySelectorAll(
    ":scope > ul.jstree-container-ul",
  );

  topLevelLists.forEach((ul) => {
    const topLevelItems = ul.querySelectorAll(":scope > li");
    topLevelItems.forEach((li) => {
      const node = extractNode(li);
      if (node) {
        treeData.push(node);
      }
    });
  });

  const jsonOutput = JSON.stringify(treeData, null, 2);

  /// ---------------- UI CONTAINER ---------------- ///

  const container = document.createElement("div");
  container.id = "tree-json-container";
  container.classList.add("qol-tree-json-container");

  container.innerHTML = `
    <div class="qol-tree-json-header">
      <strong>Workflow Structure</strong>
      <div class="qol-header-actions">
        <span id="json-format-indicator" class="qol-format-indicator">Format: JSON</span>
        <button id="copy-json-btn" class="qol-tree-json-button">Copy JSON</button>
      </div>
    </div>

    <textarea id="tree-json-textarea" class="qol-tree-json-textarea" readonly>${jsonOutput}</textarea>
    <div class="qol-csv-footer">
      <div class="qol-csv-row">
        <span id="csv-span" class="qol-csv-label">Need CSV instead?</span>
        <button id="show-tree-csv" class="qol-show-csv-button">Show CSV Version</button>
      </div>
    </div>
  `;

  /// ---------------- COPY HANDLER ---------------- ///

  setTimeout(() => {
    const copyButton = document.getElementById("copy-json-btn");
    const textarea = document.getElementById("tree-json-textarea");

    if (!copyButton || !textarea) {
      return;
    }

    copyButton.addEventListener("click", function () {
      // Prevent repeated rapid clicks
      copyButton.disabled = true;
      copyButton.ariaDisabled = "true";

      navigator.clipboard
        .writeText(textarea.value)
        .then(() => {
          const originalText = copyButton.textContent;

          copyButton.textContent = "Copied!";
          copyButton.classList.add("qol-tree-json-success");

          setTimeout(() => {
            copyButton.textContent = originalText;
            copyButton.classList.remove("qol-tree-json-success");
            copyButton.disabled = false;
            copyButton.ariaDisabled = "false";
          }, 1500);
        })
        .catch((err) => {
          console.error("Failed to copy text:", err);
          ExtensionUtils.showToast("Failed to copy JSON to clipboard.");
        });
    });
  }, 100);

  /// ---------------- DOM INSERTION ---------------- ///

  const insertTarget =
    document.querySelector(".as-subheader") ||
    document.querySelector(".js-tree-container") ||
    document.querySelector(".jstree");

  const existingContainer = document.getElementById("tree-json-container");

  if (insertTarget) {
    if (existingContainer) {
      existingContainer.replaceWith(container);
    } else {
      insertTarget.parentNode.insertBefore(container, insertTarget.nextSibling);
    }
  } else {
    document.body.appendChild(container);
  }

  /// ---------------- CSV TOGGLE ---------------- ///

  setTimeout(() => {
    const csvButton = document.getElementById("show-tree-csv");
    const csvLabel = document.getElementById("csv-span");
    const formatIndicator = document.getElementById("json-format-indicator");
    const textarea = document.getElementById("tree-json-textarea");

    if (!csvButton || !textarea) {
      return;
    }

    let showingJSON = true;

    csvButton.addEventListener("click", function () {
      if (showingJSON) {
        const flatNodes = [];

        function flattenNode(node, parentPath = []) {
          const currentPath = [...parentPath, node.name];

          flatNodes.push({
            matterId,
            matterName,
            id: node.id,
            name: node.name,
            level: currentPath.length,
            path: currentPath.join(" > "),
          });

          node.children.forEach((child) => flattenNode(child, currentPath));
        }

        treeData.forEach((root) => flattenNode(root));

        const csvFields = [
          "matterId",
          "matterName",
          "id",
          "name",
          "level",
          "path",
        ];

        const csvContent = [
          csvFields.join(","),
          ...flatNodes.map((node) =>
            csvFields
              .map((field) => {
                let value = node[field] || "";
                if (field === "path") {
                  value = `"${value.replace(/"/g, '""')}"`;
                }
                return value;
              })
              .join(","),
          ),
        ].join("\n");

        textarea.value = csvContent;

        document.getElementById("copy-json-btn").textContent = "Copy CSV";
        formatIndicator.textContent = "Format: CSV";
        csvButton.textContent = "Show JSON Version";
        csvLabel.textContent = "Need JSON instead?";

        showingJSON = false;
      } else {
        textarea.value = jsonOutput;

        document.getElementById("copy-json-btn").textContent = "Copy JSON";
        formatIndicator.textContent = "Format: JSON";
        csvButton.textContent = "Show CSV Version";
        csvLabel.textContent = "Need CSV instead?";

        showingJSON = true;
      }
    });
  }, 150);

  return treeData;
}
