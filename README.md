# The G Code Lab

A local-first creative workspace for organizing projects, drawing 2D artwork, importing images, and editing general text and source documents.

## Working features

- Dark navy, electric-blue and chrome interface using the supplied brand assets.
- Local project creation, opening, renaming, duplicating, deleting, importing and exporting.
- Project tabs for 2D Design, 3D View and Text Editor.
- 2D drawing canvas with selection, move, rectangle, ellipse, line, text, color and image placement.
- Local image library with drag-and-drop upload, search, preview and delete.
- Image cutout preview and brightness, contrast and saturation adjustments with PNG export.
- General text/source editor with line numbers, indentation, find/replace, import, autosave and export for TXT, JS, JSX, TS, TSX, HTML, CSS, JSON and Markdown.
- Browser-local persistence for projects and uploaded files.
- Responsive layout for desktop and smaller screens.

## Development

Requirements: Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
npm run lint
npm test
npm run build
```

## Data and safety notes

Projects and project artwork are stored in browser local storage. Uploaded library files are stored in IndexedDB. These stores belong to the current browser profile and device; clearing site data can remove them. Export project files and important images to keep separate copies.

Image cutouts are contrast-based visual edits and may need manual review on complex artwork. Project image elements are embedded in the project data and are limited in size to keep local storage manageable.

The 3D View is a visual presentation of 2D artwork only. It does not calculate manufacturing geometry, cutting paths, machine motion, tool settings, or machine control. The text editor is for general text and source files and does not validate or generate machine instructions.

## Not yet implemented

A full CAD/3D modeling system, desktop installer, separate product website, and expanded project asset management remain future development work. This repository is still an actively developed application, not a finished production release.
