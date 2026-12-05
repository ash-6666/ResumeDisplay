# Driver Report

A mobile-first standalone web application for drivers to log trips across three dedicated workflows: **Hire Car**, **Personal KM only**, and **Personal KM Time**.

## Features

- **Screen 1 — Report Type Selection**:
  - **Hire Car**: 4 sequential date & time entries (`1. Leaves home`, `2. Arrives at location`, `3. Leaves location`, `4. Reaches home`), followed by a confirmation screen showing all 4 entries and calculated durations for **Drive 1 (1 → 2)** and **Drive 2 (3 → 4)**.
  - **Personal KM only**: Single screen for **KM Start** and **KM End** with live total distance calculation and confirmation.
  - **Personal KM Time**: Same 4 sequential date & time entries as Hire Car, with **KM Start** on Entry 1 and **KM End** on Entry 4, plus full time & KM confirmation.
- **One-tap "Use Now"**: Quickly fills the current local date and time on any step.
- **Chronological Validation & Inline Edit**:
  - Entries must be in non-decreasing order (`Entry 1 <= Entry 2 <= Entry 3 <= Entry 4`, allowing equal consecutive times).
  - If any entry is earlier than the previous one, confirmation is blocked with a prompt to tap **Edit** and update any of the 4 dates/times (or KM values) directly on the confirmation screen.
- **Over 12-Hour Warning Popup**: Displays a warning modal if any interval or total trip exceeds 12 hours, allowing the driver to either **Edit** or confirm **This is correct** to proceed.
- **Local Persistence & CSV Export**: Confirmed reports are saved in browser `localStorage` and can be viewed under **Saved** or exported to `.csv`.

## Dependencies

- **Runtime Dependencies**: **None** (`0` third-party libraries or build tools required).
- Built purely with **HTML5**, **CSS3**, and **Vanilla JavaScript**.
- `package.json` is included with `"dependencies": {}` for standard Node/GitHub project compatibility and an optional local server script.

## Project Structure

```text
.
├── index.html      # App layout, screens, and warning modal
├── styles.css      # Mobile-first responsive styles
├── app.js          # Workflows, validation, calculations, localStorage & CSV export
├── package.json    # Project metadata & optional local server script (no dependencies)
├── .gitignore      # Git ignore rules
└── README.md       # Documentation
```

## How to Run the App

### Option 1: Open Directly (No Tools Required)
1. Download or clone the repository.
2. Double-click `index.html` to open it in Chrome, Edge, Safari, or Firefox.

### Option 2: Run with VS Code Live Server
1. Open the folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and select **Open with Live Server**.

### Option 3: Run via Local HTTP Server
Using **Python**:
```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

Using **Node.js**:
```bash
npm start
```
*(Runs `npx serve .` — requires Node.js installed; no `npm install` needed.)*

## How to Upload to GitHub

1. Create a new empty repository on GitHub (do not initialize it with a README if you are pushing these existing files).
2. Run the following commands inside this project folder:

```bash
git init
git add .
git commit -m "Initial commit: Driver Report web app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

### Optional: Host Free for Drivers on GitHub Pages
1. Go to your GitHub repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`, then click **Save**.
4. GitHub will publish a live HTTPS link you can open and bookmark on any driver's phone.
