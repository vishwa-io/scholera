# Scholera · CS 201 learning workspace

A responsive course prototype with separate professor and student workspaces for **CS 201 · Data Structures and Algorithms**.

## Included

- Professor dashboard with 15 modules and 120 seeded learning-resource records
- Student repository with 120 generated sample resource records (not 120 real uploaded documents)
- Module search, expand/collapse, draft/published states and module creation
- File picker and drag-and-drop upload queue with progress, failure and retry states
- Material destination, type, description and draft/publish controls
- Student course catalog, course structure and searchable lecture-material repository
- Published professor uploads surfaced in the student repository, with preview/download of the actual uploaded file
- Professor announcements surfaced in the student workspace after publishing
- Announcement draft, edit and simulated publishing workflow for a 200-student demo audience
- Responsive layouts for desktop and phone widths

## Run locally

```bash
npm install
npm run dev
```

Open the app in one browser profile. Choose **Professor** to add and publish a material, then use **Change workspace → Student** to see published materials and announcements.

## Build

```bash
npm run build
npm run preview
```

## Prototype and data notes

- Professor and student workspaces run on the same origin and share browser storage.
- Course records, published material metadata and announcement records use `localStorage`.
- Uploaded file bytes are stored in browser `IndexedDB` under `scholera-materials`; student preview/download retrieves those bytes from the same browser profile.
- Browser-local data is not synced between different devices, browsers or user profiles. This is a front-end demonstration, not a multi-user backend.
- The 120 seeded student resources are sample/demo entries. Files actually uploaded by the professor are stored as browser blobs and appear as additional published resources.
- Announcement delivery to 200 students is simulated. No real email, push notification or LMS message is sent.

For production use, connect authentication, a shared database, hosted file storage and a notification service.
