In this folder structure, we have updated it to make it MV3 aligned. Meaning it is structured, executed, 
and permissioned in a way that matches Chrome Manifest Version 3’s architecture, constraints, 
and reviewer expectations — not just “it loads”, but “it is designed the way MV3 intends”.

In other words:
It works today
It will keep working as Chrome evolves
It won’t raise red flags during Web Store review

Assets - not source code
Src - contains everything that can execute or directly control behavior

src/background/ -> Which parts of a Chrome extension run outside any webpage (i.e., without access to the DOM)?
	- Initialize defaults
	- Observe and coordinate shared state (storage)
	- Act as a router / coordinator, not a feature executor

src/content/ -> Which extension files can see and modify the webpage?
	- runs in a tab
	- is subject to iframe/SPAs
	- must be guarded against double execution

src/content/main.js -> Which file runs first when the extension starts executing code inside a webpage?
	- single entry point for content execution
	- Instead of Chrome injecting multiple scripts blindly, main.js:
		*executes once
		*sets guards
		*decides which features run
		*controls ordering and conditions
src/content/features/ -> What can the extension do on a page?
	- Page capabilities, not execution
	- Each file:
		*represents one capability
		*should not auto execute
		*can be enabled/disabled by main.js
	- This separation gives you:
		*deterministic execution
		*easier testing
		*safe refactoring
		*future toggles or settings

src/components/ -> Which files are imported and reused but never run automatically?
	- Reusable, non entry, cross context code
	- Key rules for components:
		*they never auto run
		*they expose functions
		*they may be used by content, popup, or background (indirectly)

src/popup/ -> What runs when the user clicks the extension icon?
	- Popup code:
		*has DOM
		*is not injected into pages 
		*should never manipulate page DOM

src/styles/ -> What styling is applied to pages?