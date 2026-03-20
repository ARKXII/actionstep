"use strict";
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// TITLE:    QoL Admin Scripts - PEXAlineitem deeplink
/// PURPOSE:  Place a deeplink to PEXA on the Pexa Line Items screen
/// AUTHOR:   Ian
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// CHANGES: 
///   Version      Date           Author          Comments            
///   0.0.0       Mar 2026        Ian             Created based on proof of concept
///   0.0.1       Mar 2026        Anna            Refactoring for ACE
///   
///---------------------------------------------------------------------------------------------------------------------------------------------------///
/// To add a new features:
///
///---------------------------------------------------------------------------------------------------------------------------------------------------///
 

function pexalineitemsdeeplink(currentURL, environment) {

  // "https://api-tst.pexalabs.com.au/pexa_web/dl/workspaces/PEXA1234567?role=Incoming Mortgagee"
  // "https://api.pexa.com.au/pexa_web/dl/workspaces/PEXA254120612?role=Incoming Mortgagee"

  let pexaURL = "";
  let role = "";

  const reportName = document.getElementById("report_name");
  if (reportName) {
    const text = reportName.innerText;
    // Send the data to your background service worker
    console.log("Report name: ", text);
  }

  if (!reportName || !reportName.textContent.includes("NEW PEXA Financial Line Items")) {
    //console.log("Not on PEXA Financial Line Items screen - exiting function");
    return false;
  }

  const matterType = getMatterType();

  // console.log(`pexaURL: ${pexaURL}, role: ${role}`);



  const pexaRegex = /PEXA\d{9}/;
  let attempts = 0;
  const maxAttempts = 5;
  let matches = [];

  const watcher = setInterval(() => {
    attempts++;
    console.log(`Attempt ${attempts}/${maxAttempts}: Searching for PEXA ID...`);

    matches = findPexaValue(); // 

    if (matches.length > 0) {
      console.log("✅ Success! Found:", matches);
      clearInterval(watcher);
      // add deeplink button to the page if we found a pexa id, if there are multiple ids found we will just use the first one for now but we could potentially add a dropdown to select which one to open if there are multiple found. For now we will just log a warning if there are multiple found and use the first one.
      const pexaID = matches[0];


      const deeplinkURL = getDeeplinkURL(pexaID);
      console.log("deeplinkURL:", deeplinkURL);
      createbutton(deeplinkURL, pexaID);
      if (matches.length > 1) {
        console.warn(`⚠️ Warning: Multiple PEXA IDs found (${matches.length}). Using the first one: ${pexaID}`);
      }

    } else if (attempts >= maxAttempts) {
      console.warn("❌ Timed out: PEXA ID not found after 5 seconds.");
      clearInterval(watcher);
    }
  }, 1000);




}



// -----------------------------------------helpers---------------------
function findPexaValue() {
  const results = [];
  const pexaRegex = /PEXA\d{9}/;
  function searchNode(root) {
    if (!root) return;
    // Search TDs
    root.querySelectorAll('td').forEach(td => {
      const text = td.textContent.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
      if (pexaRegex.test(text)) results.push(text.match(pexaRegex)[0]);
    });
    // Check Iframes
    root.querySelectorAll('iframe').forEach(iframe => {
      try { searchNode(iframe.contentDocument || iframe.contentWindow.document); } catch (e) { }
    });
    // Check Shadow DOM
    root.querySelectorAll('*').forEach(el => { if (el.shadowRoot) searchNode(el.shadowRoot); });
  }
  searchNode(document);
  return [...new Set(results)];
}


function createbutton(deeplinkURL, pexaID) {
  const pexacolor = "#92257f";  // PEXA PURPLE
  const button = document.createElement("button");
  button.textContent = `🔗 ${pexaID}`;
  button.style = `margin:5px;padding:5px 5px;font-size:13px;background-color:${pexacolor};color:white;border:none;outline:none;border-radius:6px;cursor:pointer;display:flex;align-items:center;user-select:none;transition:background-color 0.3s ease;`;
  button.style.zIndex = "9999";
  button.style.cursor = 'pointer';
  button.style.verticalAlign = 'middle';
  button.onclick = () => window.open(deeplinkURL, "_blank");

  const header = document.getElementById('report_name');

  header.insertAdjacentElement('beforeend', button);



  // document.body.appendChild(button);
}

// check for matter type

function getMatterType() {

  // 1. Target the H2 with the class "Type"
  const typeHeader = document.querySelector('h2.Type');
  if (typeHeader) {
    // 2. Get the text and convert to lowercase for a case-insensitive check
    const headerText = typeHeader.textContent.toLowerCase();

    // 3. Check for your keywords
    const isFinance = headerText.includes('finance');
    const isDischarges = headerText.includes('discharges');

    if (isFinance || isDischarges) {
      console.log("Match found! Type is:", headerText);

      return isDischarges ? 'Discharges' : 'Finance';
    } else {
      console.log("Header found, but keywords do not match.");
    }
  } else {
    console.log("The h2.Type element was not found on the page.");
  }
}

function getDeeplinkURL(pexaID) {
  // set base url based on environment
  let pexaURL = "";
  let role = "";
  
  if (environment === 'STAGING') {
    pexaURL = 'https://api-tst.pexalabs.com.au/pexa_web/dl/workspaces/';
  }
  else {
    pexaURL = 'https://api.pexa.com.au/pexa_web/dl/workspaces/';
  }

  // set role based on matter type name (tbc how to get this from document)
  // <h2 class="Type">Finance or Discharges</h2>

  const mattertype = getMatterType();
  if (mattertype === 'Discharge') {
    role = '?role=Mortgagor on title'; // tbc! mortgagor on title?
  } else {
    role = '?role=Incoming Mortgagee';  // default to finance role if we can't determine the matter type, as most of the line items are for finance matters. We can update this later if we find other common matter types that use this screen and have a different role.
  }
  // role = encodeURIComponent(role);

  const deeplinkURL = `${pexaURL}${pexaID}${role}`;

  console.log(deeplinkURL);

  return deeplinkURL;
}