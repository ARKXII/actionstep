// Add +5 buttons and implement the shifting logic
function initAddShiftButtonsToAll() {
    const formOrderInputs = document.querySelectorAll('input[id$="-form_order"]');
    
    formOrderInputs.forEach(input => {
        // Skip if button already exists
        if (input.nextElementSibling && input.nextElementSibling.classList && 
            input.nextElementSibling.classList.contains('shift-plus5-btn')) {
            return;
        }
        
        // Create the +5 button
        const button = document.createElement('button');
        button.textContent = '+5';
        button.className = 'shift-plus5-btn';
        button.style.marginLeft = '8px';
        button.style.padding = '2px 8px';
        button.style.fontSize = '11px';
        button.style.fontWeight = 'bold';
        button.style.cursor = 'pointer';
        button.style.backgroundColor = '#28a745';
        button.style.color = 'white';
        button.style.border = 'none';
        button.style.borderRadius = '3px';
        button.style.transition = 'background-color 0.2s';
        
        // Hover effect
        button.onmouseover = () => button.style.backgroundColor = '#218838';
        button.onmouseout = () => button.style.backgroundColor = '#28a745';
        
        // Store reference to the input
        button.dataset.targetId = input.id;
        
        // Add click handler with the actual logic
        button.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const currentInput = document.getElementById(button.dataset.targetId);
            const currentRow = currentInput.closest('.js-subform-row');
            
            // Get all rows
            const allRows = Array.from(document.querySelectorAll('.js-subform-row'));
            
            // Find the index of the current row
            const currentIndex = allRows.indexOf(currentRow);
            
            // Get all rows below the current one
            const rowsBelow = allRows.slice(currentIndex + 1);
            
            if (rowsBelow.length === 0) {
                console.log('No rows below to shift');
                return;
            }
            
            console.log(`🟢 Shifting ${rowsBelow.length} rows below ${currentInput.id}`);
            console.log(`   Current value: ${currentInput.value}`);
            
            // Add +5 to each row below
            rowsBelow.forEach(row => {
                const formOrderInput = row.querySelector('input[id$="-form_order"]');
                if (formOrderInput) {
                    const currentValue = parseInt(formOrderInput.value, 10) || 0;
                    const newValue = currentValue + 10;
                    formOrderInput.value = newValue;
                    console.log(`   Updated ${formOrderInput.id}: ${currentValue} → ${newValue}`);
                }
            });
            
            // Optional: Visual feedback
            rowsBelow.forEach(row => {
                row.style.backgroundColor = '#fff3cd';
                setTimeout(() => {
                    row.style.backgroundColor = '';
                }, 500);
            });
            
            console.log('✅ Shift complete!');
        };
        
        // Insert button after the input
        input.parentNode.insertBefore(button, input.nextSibling);
    });
}

// Watch for dynamically added rows
const observer = new MutationObserver(() => initAddShiftButtonsToAll());
observer.observe(document.body, { childList: true, subtree: true });