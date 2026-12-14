# The G Code Lab

A local-first creative design workspace for importing images, building editable 2D artwork, exploring dimensional 3D presentations, and editing general text and source documents.

## Current features

- Dark navy, electric-blue and chrome interface using the supplied G Code Lab brand assets.
- Local project creation, opening, renaming, duplicating, deleting, importing and exporting.
- Separate 2D Design, interactive 3D Studio and Code Editor workspaces.
- 2D drawing canvas with selection, movement, rectangles, ellipses, lines, text, color and image placement.
- Interactive dimensional scene with orbit-style pointer controls, zoom and adjustable object depth for supported artwork elements.
- Source editor with line numbers, indentation, find/replace, import and export for TXT, JS, JSX, TS, TSX, HTML, CSS, JSON and Markdown.
- A Preview panel for reviewing the current project's visual artwork while editing source text.
- Local image library with drag-and-drop upload, search, preview and delete.
- Image cutout preview and brightness, contrast and saturation adjustments with PNG export.
- Browser-local persistence for projects and uploaded files.
- Responsive layouts for desktop and smaller screens.

## Development

Requirements: Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
npm run lint
npm test
npm run build
```

## Data, image and preview notes

Projects and project artwork are stored in browser local storage. Uploaded library files are stored in IndexedDB. These stores belong to the current browser profile and device; clearing site data can remove them. Export project files and important images to keep separate copies.

Image cutouts are contrast-based visual edits and may need manual review on complex artwork. The 2D canvas stores editable artwork elements; uploaded source files remain available in the local file library.

The 3D Studio creates an interactive dimensional presentation from supported 2D artwork elements. It is a visual design feature, not a general-purpose CAD system, a physical simulation, or a machine-operation feature. The Code Editor edits general text and source files. Its Preview panel displays the current artwork; it does not execute arbitrary uploaded source code.

## Development status

This is an actively developed application. Advanced image-to-geometry reconstruction, robust 3D mesh editing, expanded asset management, cloud sync, and desktop packaging are not yet complete. Features should be tested locally before relying on them.
