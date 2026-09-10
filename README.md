# JSONgen

JSONgen is a browser-based visual flow editor for designing structured JSON conversation or workflow graphs. It lets you define reusable tags, create blocks and steps, link choices between blocks, and export the final structure as a clean JSON object.

This project is built as a lightweight React app and is designed for rapid prototyping of logic trees, decision flows, and prompt-like step sequences without writing raw JSON by hand.

## What this app does

The app gives you a canvas where each block represents a logical unit in a flow. Within each block you can:

- add steps
- attach reusable tags to each step
- set field values for those tags
- define choice labels and destinations
- link one choice to another block
- duplicate, rename, delete, collapse, and reorder pieces of the graph

The result is compiled into a JSON structure where each block name becomes a top-level key and each step becomes an object of tag/value pairs plus optional choice metadata.

## Tech stack

- React 19 for UI rendering and component composition
- Vite 8 for fast local development and production builds
- JavaScript/JSX for app logic and UI state
- CSS for styling the editor layout and visual graph components
- localStorage persistence for saving editor state in the browser
- GitHub Pages deployment support via `gh-pages`

## Project structure

- `src/App.jsx` — top-level app shell and editor orchestration
- `src/components/` — canvas, block, step, sidebar, and choice UI pieces
- `src/state/` — reducer logic, undo history, and state schema
- `src/utils/` — JSON export and browser persistence helpers
- `public/` and `src/assets/` — static assets and app shell styling

## Unique areas of this app

### 1. Visual flow modeling
The app is a graph editor. Woah...

### 2. Tag-driven schema
Tags act like reusable field definitions. Instead of hard-coding JSON keys in each step, the editor lets you define a tag library and attach values as needed. This keeps the structure consistent and easy to manage as flows grow.

### 3. Live export pipeline
The JSON preview is generated from the in-memory state on every update, so the app stays synchronized with the visual editor. This is useful for quickly testing and copying generated output into downstream systems.

### 4. Browser-first workflow
The app is intentionally front-end-only and stores the current graph in the browser, making it easy to prototype flows without a backend or database.

## Getting started

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Production build

```bash
npm run build
```

## Deployment

```bash
npm run deploy
```

This uses the configured GitHub Pages deployment flow defined in the project package scripts.

## Best use cases

This app is especially useful for:

- conversation flow design
- decision tree prototyping
- state-machine configuration
- JSON schema visualization for workflow tools
- lightweight editor workflows before backend implementation

JSONgen is originally created as a helper application
to aid a browser game's dialogue manager which reads character 
scripts in JSON format. It turns out drawing graphs is easier
than typing a bunch of letters out.
