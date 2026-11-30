# Scholera · Professor workspace

A lightweight React + Vite prototype for the professor side of Scholera.

## Included

- Course dashboard with a 15-module course and 120 seeded materials
- Module list with expand/collapse, search, draft/published states and module creation
- File picker and drag-and-drop upload queue with progress, failure and retry states
- Material destination, type, instructions and draft/publish controls
- Announcement creation, editing, draft saving and publishing to a 200-student demo audience
- Responsive layout for desktop and phone widths
- Browser persistence using localStorage

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Prototype notes

This is a front-end prototype. Course data and announcement records persist in the current browser via localStorage. Upload progress is simulated; the selected file's metadata is stored, but file bytes are not uploaded to a server. Publishing an announcement updates the prototype's course state and displays the 200-student audience confirmation; it does not send real email, push notifications or LMS messages.

To make this production-ready, connect authentication, a database, file storage and a notification service.
