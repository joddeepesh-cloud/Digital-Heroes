# Page Pulse ⚡

Page Pulse is a production-quality, full-stack web application designed for auditing web pages. It analyzes SEO, speed performance, content structure, and accessibility metrics. 

Developed specifically for the **Digital Heroes Software Development** qualification task.

---

## 🏗️ Architecture

The project is structured as an npm workspaces monorepo containing a React frontend and an Express backend, both fully built in TypeScript.

```
Digital Hero/
├── package.json (root workspaces configuration)
├── client/ (React + TypeScript + Vite + Tailwind CSS v4)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ResultsDisplay.tsx (Detailed metrics render)
│   │   │   ├── HistorySidebar.tsx (Persistent audit history sidebar)
│   │   │   ├── ThemeToggle.tsx (Accessible color scheme selector)
│   │   │   └── SkeletonLoading.tsx (Interactive layout placeholder)
│   │   ├── App.tsx (Main dashboard coordinate node)
│   │   └── index.css (Tailwind CSS custom directives)
│   └── vite.config.ts (Development reverse-proxy to port 5001)
└── server/ (Node.js + Express + TypeScript)
    ├── src/
    │   ├── routes/ (Express router routes, no business logic)
    │   ├── controllers/ (Request parameters validation and HTTP responses)
    │   ├── services/ (Orchestrates fetching and Cheerio parsing processes)
    │   ├── validators/ (Zod schema checking for URL targets)
    │   ├── utils/ (HTML Cheerio parser and Axios custom client wrapper)
    │   └── app.ts / server.ts (Express setup and entry points)
    └── tests/ (Jest + Supertest integration tests)
```

### Backend Design Rules
- **No business logic in routes**: All router scripts immediately delegate to controller functions.
- **Robust error handling**: Connection failures, DNS exceptions, timeouts (10 seconds), and invalid media formats are intercepted and returned with descriptive error payloads and appropriate HTTP status codes (e.g. 504 Gateway Timeout, 400 Bad Request, 502 Bad Gateway).
- **Audit availability**: Bypasses standard Axios failure modes for non-2xx status codes (`validateStatus: () => true`). This ensures that pages returning 404 or 500 errors can still be crawled, parsed for header structures, and evaluated.

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js (version 20+ recommended)
- npm

### 1. Installation
To install dependencies for all workspaces (both frontend and backend), run the following command in the root folder:
```bash
npm install
```

### 2. Development Mode
To start both the frontend Vite dev server and the backend Express service concurrently, run:
```bash
npm run dev
```
- Frontend will load on [http://localhost:5173](http://localhost:5173).
- Backend will run on [http://localhost:5001](http://localhost:5001).
- Requests from the frontend matching `/api` are automatically proxied to the backend by the Vite dev server.

### 3. Production Build
To verify type safety and bundle both workspaces for production output:
```bash
npm run build
```

### 4. Running Tests
To run the Jest and Supertest backend integration test suites:
```bash
npm test
```

---

## 📄 API Contract

### **POST** `/api/audit`
Audits the target webpage and extracts structure, metadata, and speeds.

#### Request Headers
`Content-Type: application/json`

#### Request Body
```json
{
  "url": "https://example.com"
}
```

#### Successful Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "status": 200,
    "responseTimeMs": 142,
    "finalUrl": "https://example.com/",
    "title": "Example Domain",
    "description": "This domain is for use in illustrative examples in documents.",
    "h1Count": 1,
    "missingAltCount": 0,
    "wordCount": 38
  }
}
```

#### Error Response (`400 Bad Request`) - Malformed URL
```json
{
  "success": false,
  "error": "Invalid URL. URL must start with http:// or https:// and be a valid web address.",
  "code": "INVALID_URL"
}
```

#### Error Response (`504 Gateway Timeout`) - Timeout Limit Exceeded
```json
{
  "success": false,
  "error": "Request timed out while trying to fetch the URL.",
  "code": "TIMEOUT"
}
```

#### Error Response (`400 Bad Request`) - Non-HTML Content (e.g. PDF/Image)
```json
{
  "success": false,
  "error": "Target URL did not return HTML content. Received Content-Type: application/pdf",
  "code": "INVALID_CONTENT_TYPE"
}
```

---

## 🎨 Design Decisions

1. **Light / Dark Theme Hook**: Designed to match modern guidelines. It defaults to the user's OS preference via CSS and matches runtime media queries, allowing users to select the opposite theme which is then pinned in `LocalStorage` to prevent FOUC (Flash of Unstyled Content).
2. **Word Count Clean Method**: Standard word count utilities can get skewed by scripting metadata or navigation drawers. Page Pulse clones the HTML body and strips `<script>`, `<style>`, `<noscript>`, `<svg>`, `<iframe>`, `<header>`, `<footer>`, and `<nav>` tags before calculating text length, ensuring we count only the primary visible content.
3. **Export & Printing Style Sheets**: Rather than pulling in large PDF generators that bloat the bundle size, we configured clean page print media rules (`@media print` in CSS) so that triggering the standard print window (`window.print()`) formats the results card directly into a clean A4 PDF.
4. **History Persistence**: Persists the user's last 20 audits in `LocalStorage` with a sidebar drawer.

---

## 🔮 Future Improvements

- **Broken Link Checker**: Recursively crawl `<a>` tags in parsed HTML body to check for dead links.
- **Auditing Schemas**: Extract microdata/Structured Schema graphs (`ld+json`) to inspect search-result rich-snippet parameters.
- **Detailed Accessibility Audits**: Expand Cheerio checks to query layout headers order (`H1` -> `H2` -> `H3` nested correctly), `aria-*` tags, and target contrast ratios.
- **Screenshot Capture**: Integrate Puppeteer inside the backend worker class to capture real-time layouts and render snapshots beside performance ratings.
