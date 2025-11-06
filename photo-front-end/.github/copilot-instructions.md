# Photo S3 Frontend AI Development Guide

This guide provides essential context for AI agents working with this React photo management application.

## Project Overview

- Frontend for a photo management service built with React + Vite
- Handles photo uploads, display, and management through a REST API
- Uses TailwindCSS for styling with a responsive design

## Architecture & Data Flow

### API Integration (`src/api.js`)

- REST API base URL: `http://localhost:8080`
- Key endpoints:
  - `POST /api/photos/upload` - Multipart form upload
  - `GET /api/photos` - List all photos
  - `GET /api/photos/:filename` - Get public URL
  - `DELETE /api/photos/:filename` - Delete photo

### Component Structure

- `PhotoGrid.jsx` - Responsive grid layout for photos
- `PhotoCard.jsx` - Individual photo display with actions
- `UploadForm.jsx` - Handles file selection and upload UI

## Development Workflow

### Setup & Running

```bash
npm install
npm run dev    # Start dev server
npm run build  # Production build
npm run lint   # Run ESLint
```

### Key Conventions

1. Component Structure:

   - Functional components with hooks
   - Props documented with JSDoc comments
   - State management via component props and callbacks

2. API Integration:

   - All API calls centralized in `src/api.js`
   - Axios instance with common config
   - File operations use FormData for uploads

3. Styling:
   - TailwindCSS utility classes
   - Responsive design with grid system
   - Common color scheme: gray-900 for buttons, gray-500 for helper text

## Common Tasks

### Adding New Photo Operations

1. Add API method in `src/api.js`
2. Create/update component to use the API
3. Wire up through component props

### File Upload Handling

- Max file size ~5-10MB (frontend recommendation)
- Accepts all image types (`accept="image/*"`)
- Upload state managed through `busy` flag
