# 🏭 WarePro — Enterprise Inventory Management System

A premium, full-featured warehouse inventory manager built with React 18 + Vite.

---

## ✨ Features

### Core
- ✅ Full CRUD — Add, View, Edit, Delete items
- ✅ React Router v6 — `/`, `/dashboard`, `/add`, `/edit/:id`, `/analytics`, `/alerts`, `/activity`, `/export`
- ✅ localStorage persistence with auto-backup every 30s

### UI / Design
- 🌑 **Deep-space glassmorphism** dark theme + full light mode toggle
- 🎨 Premium fonts: Syne + Plus Jakarta Sans + JetBrains Mono
- 🖼 Animated gradient orb backgrounds
- 📱 Fully responsive — mobile sidebar hamburger menu

### Analytics Dashboard
- 📊 Bar charts, Pie charts, Line charts, Horizontal bar charts (recharts)
- 📈 Items per warehouse, category distribution, stock health, activity trend
- 🔢 Live summary stats with trend indicators

### Advanced Filtering & Sort
- 🔍 Search by name, ID, category, warehouse
- 🎤 Voice search via Web Speech API
- 🏷 Filter by Category, Warehouse, Stock Status
- ↕ Sort by any column (asc/desc)
- 📄 Pagination (10 items per page)

### Security Features
- 🔐 Login page with role-based access (Admin / Staff)
- 🛡 Input sanitization — strips HTML/JS injection
- ✅ Unique ID protection — no duplicate IDs
- 🏥 Data integrity — validates localStorage on load
- ⏱ Timestamp audit trail on every change

### Smart Features
- 🤖 AI category suggestion — auto-detects category from item name
- 📦 QR code generator for every item (qrcode.react)
- 🎤 Voice input on Add Item form
- 🔔 Low-stock toast notifications on app load
- ⚠ Dedicated Low Stock Alerts page with progress bars
- 📋 Activity Log — full audit trail (add/edit/delete/login)

### Import / Export
- 📤 Export to Excel (.xlsx)
- 📤 Export to CSV
- 📤 Export JSON backup
- 📥 Import from CSV or Excel with preview + validation

---

## 🚀 Quick Start

```bash
# 1. Unzip and enter project
cd warehouse-pro

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
# → http://localhost:5173
```

## 🔐 Login Credentials

| Role  | Username | Password   | Access |
|-------|----------|------------|--------|
| Admin | admin    | admin123   | Full access — add, edit, delete, export |
| Staff | staff    | staff123   | View, filter, QR codes only |

## 📦 Build for Production

```bash
npm run build
# Output: dist/
```

## 🌐 Deploy

**Vercel:** `npx vercel` (recommended, zero config)

**Netlify:** Build command `npm run build`, publish dir `dist`
(The `public/_redirects` file is already included for SPA routing)

---

## 🏗 Tech Stack

| Package | Purpose |
|---------|---------|
| React 18 | UI |
| Vite | Build tool |
| React Router v6 | Routing |
| recharts | Charts and analytics |
| xlsx | Excel export/import |
| papaparse | CSV parse/export |
| qrcode.react | QR code generation |
| localStorage | Data persistence |
| Web Speech API | Voice search |
