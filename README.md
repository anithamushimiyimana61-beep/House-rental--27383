# House Rental Management System

## Requirements

- Node.js 18 or newer
- npm

## Setup

Install dependencies in both applications:

```powershell
cd backend
npm install
cd ..\client
npm install
```

Configure administrator credentials as environment variables before starting the backend. Do not commit credentials or `.env` files.

In PowerShell:

```powershell
$env:ADMIN_USER = "your-admin-username"
$env:ADMIN_PASS = "your-strong-admin-password"
cd backend
npm start
```

In a second terminal:

```powershell
cd client
npm run dev
```

## Tests

```powershell
cd backend
npm test
npm run coverage
```

The test suite uses isolated test credentials and resets the JSON database between tests. Runtime database files, uploaded files, coverage output, build output, and assessment artifacts are intentionally excluded from Git.
