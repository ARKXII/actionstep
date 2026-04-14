// Store the last row's form order value
let lastFormOrderValue = 0;

// Function to add +5 buttons to all form order inputs
function addShiftButtonsToAll() {
  const formOrderInputs = document.querySelectorAll('#fields input[id$="-form_order"]');

  formOrderInputs.forEach((input) => {
    // Check if button already exists
    if (
      input.nextElementSibling &&
      input.nextElementSibling.classList &&
      input.nextElementSibling.classList.contains("shift-plus5-btn")
    ) {
      return;
    }

    const button = document.createElement("button");
    button.textContent = "+5";
    button.className = "shift-plus5-btn";
    button.style.marginLeft = "8px";
    button.style.padding = "2px 8px";
    button.style.fontSize = "11px";
    button.style.fontWeight = "bold";
    button.style.cursor = "pointer";
    button.style.backgroundColor = "#28a745";
    button.style.color = "white";
    button.style.border = "none";
    button.style.borderRadius = "3px";
    button.style.transition = "background-color 0.2s";

    button.onmouseover = () => (button.style.backgroundColor = "#218838");
    button.onmouseout = () => (button.style.backgroundColor = "#28a745");

    button.dataset.targetId = input.id;

    button.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();

      const currentInput = document.getElementById(button.dataset.targetId);
      if (!currentInput) return;

      const currentRow = currentInput.closest(".js-subform-row");
      const allRows = Array.from(document.querySelectorAll('#fields .js-subform-row'));
      const currentIndex = allRows.indexOf(currentRow);
      const rowsBelow = allRows.slice(currentIndex + 1);

      if (rowsBelow.length === 0) {
        console.log("No rows below to shift");
        return;
      }

      console.log(`🟢 Shifting ${rowsBelow.length} rows below ${currentInput.id}`);

      rowsBelow.forEach((row) => {
        const formOrderInput = row.querySelector('input[id$="-form_order"]');
        if (formOrderInput) {
          const currentValue = parseInt(formOrderInput.value, 10) || 0;
          const newValue = currentValue + 5;
          formOrderInput.value = newValue;
          console.log(`   Updated ${formOrderInput.id}: ${currentValue} → ${newValue}`);
        }
      });

      rowsBelow.forEach((row) => {
        row.style.backgroundColor = "#fff3cd";
        setTimeout(() => {
          row.style.backgroundColor = "";
        }, 500);
      });

      console.log("✅ Shift complete!");
    };

    input.parentNode.insertBefore(button, input.nextSibling);
  });
}

// Get the form order of the last row within #fields and store it
function captureLastFormOrderValue() {
  const allRows = document.querySelectorAll('#fields .js-subform-row');
  if (allRows.length === 0) {
    console.log("No rows found in #fields");
    lastFormOrderValue = 0;
    return null;
  }
  
  const lastRow = allRows[allRows.length - 1];
  
  // Try multiple selectors to find the form order input
  const selectors = [
    'input[id$="-form_order"]',           // Ends with -form_order
    'input[name$="[form_order]"]',        // Name ends with [form_order]
    'input[name*="form_order"]',          // Name contains form_order
    '.as-field--decimal input',           // The decimal field class
  ];
  
  let formOrderInput = null;
  for (const selector of selectors) {
    formOrderInput = lastRow.querySelector(selector);
    if (formOrderInput) {
      break;
    }
  }
  
  if (formOrderInput) {
    const value = parseInt(formOrderInput.value, 10) || 0;
    lastFormOrderValue = value;
    console.log(`📊 Captured last row form order BEFORE adding new row: ${lastFormOrderValue} (${formOrderInput.id || formOrderInput.name})`);
    return value;
  }
  
  console.log("Could not find form order input in last row");
  lastFormOrderValue = 0;
  return null;
}

// Find and focus on the data_field_name input in a row
function focusDataFieldName(row) {
  if (!row) {
    console.log("No row provided for focusing");
    return false;
  }
  
  // Try multiple selectors to find the data_field_name input
  const selectors = [
    'input[name*="[data_field_name]"]',   // Name contains [data_field_name]
    'input[id$="-data_field_name"]',      // ID ends with -data_field_name
    'input[name*="data_field_name"]',     // Name contains data_field_name
    'input[type="hidden"][name*="data_field_name"]', // Hidden input with data_field_name
  ];
  
  let dataFieldInput = null;
  for (const selector of selectors) {
    dataFieldInput = row.querySelector(selector);
    if (dataFieldInput) {
      console.log(`Found data_field_name using selector: ${selector}`);
      break;
    }
  }
  
  if (dataFieldInput) {
    // Focus on the input
    setTimeout(() => {
      dataFieldInput.focus();
      dataFieldInput.select();
      console.log(`🎯 Focused on data_field_name: ${dataFieldInput.id || dataFieldInput.name}`);
    }, 100);
    return true;
  }
  
  // If not found, try to find any text input in the first column
  const firstColumn = row.querySelector('td:first-child');
  if (firstColumn) {
    const textInput = firstColumn.querySelector('input[type="text"]');
    if (textInput) {
      setTimeout(() => {
        textInput.focus();
        textInput.select();
        console.log(`🎯 Focused on fallback text input: ${textInput.id || textInput.name}`);
      }, 100);
      return true;
    }
    
    // Or click on the link if it's an anchor
    const link = firstColumn.querySelector('a');
    if (link) {
      console.log(`Found link in first column, but it's not an input: ${link.href}`);
    }
  }
  
  console.log("Could not find data_field_name input or focusable element in new row");
  return false;
}

// Set the form order for a new row based on captured value
function setNewRowFormOrder(newRow) {
  if (!newRow) {
    console.log("No new row provided");
    return false;
  }
  
  // Find the form order input in the new row
  const selectors = [
    'input[id$="-form_order"]',
    'input[name$="[form_order]"]',
    'input[name*="form_order"]',
    '.as-field--decimal input',
  ];
  
  let formOrderInput = null;
  for (const selector of selectors) {
    formOrderInput = newRow.querySelector(selector);
    if (formOrderInput) {
      console.log(`Found form order input in new row using selector: ${selector}`);
      break;
    }
  }
  
  if (formOrderInput) {
    const newValue = lastFormOrderValue + 1;
    const oldValue = formOrderInput.value;
    formOrderInput.value = newValue;
    console.log(`📝 Set new row form order: ${oldValue} → ${newValue} (based on captured last value ${lastFormOrderValue})`);
    
    // Trigger events to notify any frameworks
    formOrderInput.dispatchEvent(new Event('change', { bubbles: true }));
    formOrderInput.dispatchEvent(new Event('input', { bubbles: true }));
    
    return true;
  }
  
  console.log("Could not find form order input in new row");
  return false;
}

// Find the Add Row button and capture the last row value when clicked
function enhanceAddRowButton() {
  const addRowButton = document.querySelector('#AddRowDataField, button[name="AddRow"], .js-subform-add-line');
  
  if (!addRowButton) {
    console.log("Add Row button not found");
    return;
  }
  
  if (addRowButton.dataset.enhanced === "true") return;
  addRowButton.dataset.enhanced = "true";
  
  console.log("✅ Found Add Row button, adding click handler");
  
  addRowButton.addEventListener("click", () => {
    // FIRST: Capture the last row's form order BEFORE the new row is added
    console.log("🔵 Add Row button clicked - capturing last row form order...");
    captureLastFormOrderValue();
  });
}

// Detect new rows within #fields
function detectNewRows() {
  const fieldsDiv = document.getElementById('fields');
  if (!fieldsDiv) {
    console.log("Waiting for #fields div to appear...");
    return;
  }
  
  const table = fieldsDiv.querySelector('table.as-subform');
  if (!table) {
    console.log("Table not found within #fields");
    return;
  }
  
  let currentRowCount = document.querySelectorAll('#fields .js-subform-row').length;
  
  const rowObserver = new MutationObserver((mutations) => {
    // Wait a bit for the new row to be fully populated
    setTimeout(() => {
      const currentRows = document.querySelectorAll('#fields .js-subform-row');
      const newRowCount = currentRows.length;
      
      if (newRowCount > currentRowCount) {
        console.log(`📊 New row detected! Row count: ${currentRowCount} → ${newRowCount}`);
        
        // Find the new row (the last one)
        const newRow = currentRows[currentRows.length - 1];
        
        // Set the new row's form order based on the captured value
        setNewRowFormOrder(newRow);
        
        // Focus on the data_field_name input
        focusDataFieldName(newRow);
        
        // Add +5 buttons to all rows (which will include the new one)
        addShiftButtonsToAll();
        
        currentRowCount = newRowCount;
      }
    }, 150); // Slightly longer delay to ensure the new row is fully populated
  });
  
  rowObserver.observe(table, { childList: true, subtree: true });
  console.log("✅ Row detection active for table in #fields");
}

// Initialize
function initialize() {
  console.log("🚀 Initializing script");
  addShiftButtonsToAll();
  enhanceAddRowButton(); // This captures the last row value on button click
  detectNewRows(); // This detects and processes the new row
}

// Start the script - look for #fields div specifically
if (document.getElementById('fields')) {
  initialize();
} else {
  const waitForFields = new MutationObserver(() => {
    if (document.getElementById('fields')) {
      waitForFields.disconnect();
      initialize();
    }
  });
  waitForFields.observe(document.body, { childList: true, subtree: true });
}