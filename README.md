# TaskFlow – Collaborative Sprint & Kanban Workspace

A Kanban board built with HTML, CSS, and vanilla JavaScript.

## Week 1
- Static three-column board layout.
- Reusable task-card styles and colour-coded priority labels.
- Responsive layout for smaller screens.

## Week 2
- Stores task data in an array of objects.
- Uses `render()` to build the board from the array.
- Adds tasks without reloading the page and rejects blank titles.
- Moves tasks between To Do, In Progress, and Done.
- Deletes tasks after confirmation.
- Updates column counts and total task count automatically.
- Uses event delegation and `data-*` attributes for card actions.

## Run locally
Open this folder in VS Code and launch `index.html` with Live Server, or open `index.html` directly in a browser.

No dependencies or build tools are required.

## Note
Tasks are held in a JavaScript array for this week's exercise. Refreshing the page resets the board to the six sample tasks; saving tasks permanently is outside this week's scope.
