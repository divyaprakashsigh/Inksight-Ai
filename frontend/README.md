# InkSight AI — Frontend

This folder contains the React-based frontend for InkSight AI. It provides a simple UI to upload handwriting images, send them to the backend for analysis, and display results and recent history.

This README covers how to install, run, build and test the frontend, plus a quick overview of the project structure and how it communicates with the backend.

## Requirements

- Node.js (16+ recommended) and npm or yarn
- The InkSight AI backend running locally at http://localhost:5000 (see backend/README or `backend/app.py`)

## Install

From the `frontend` directory install dependencies:

```bash
npm install
# or
yarn
```

## Run (development)

Start the dev server (runs on http://localhost:3000 by default):

```bash
npm start
# or
yarn start
```

The frontend is configured to call the backend at `http://localhost:5000`. The backend's CORS allows requests from `http://localhost:3000`.

## Build (production)

Build a production-optimized bundle into the `build/` folder:

```bash
npm run build
# or
yarn build
```

## Test

Run unit tests with:

```bash
npm test
# or
yarn test
```

## Project structure (important files)

- `src/` — React source code
	- `components/UploadZone.js` — UI for uploading images
	- `components/ResultsCard.js` — Displays an analysis result
	- `components/HistorySidebar.js` — Shows recent scans
	- `hooks/useAnalyzer.js` — Hook wrapping API calls
- `public/` — Static public files
- `package.json` — scripts and dependencies

## Backend API (quick reference)

The frontend expects the backend to be available at `http://localhost:5000` with the following endpoints:

- POST /analyze — multipart/form-data with `file` field. Returns analysis JSON including `prediction`, `confidence`, `metrics`, and `image_url`.
- GET /history — returns a list of recent scans.
- GET /uploads/<filename> — serves uploaded image files.

Example fetch from frontend (simplified):

```js
// POST /analyze with FormData
const form = new FormData();
form.append('file', fileInput.files[0]);
const res = await fetch('http://localhost:5000/analyze', { method: 'POST', body: form });
const json = await res.json();
```

## Environment & configuration notes

- Dev server: `npm start` runs the CRA dev server on port 3000. The backend runs on port 5000.
- File size limits and allowed types are enforced by the backend (see `backend/app.py`).

## Contribution

If you modify frontend behavior that changes the API contract (payloads, field names), update the backend or coordinate changes so both sides stay compatible.

## Troubleshooting

- If CORS errors appear, ensure the backend is running and CORS origins include `http://localhost:3000`.
- If uploads fail, check backend logs and ensure `backend/static/uploads` exists and is writable.

## License

This project follows the license in the repository root.
