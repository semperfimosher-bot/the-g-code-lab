# The G Code Lab

A local-first creative design workspace for importing images, building editable 2D artwork, exploring dimensional 3D presentations, and editing general text and source documents.

## Current features

- Dark navy, electric-blue and chrome interface using the supplied G Code Lab brand assets.
- Local project creation, opening, renaming, duplicating, deleting, importing and exporting.
- Separate 2D Design, interactive 3D Studio and Code Editor workspaces.
- 2D drawing canvas with selection, movement, rectangles, ellipses, lines, text, color and image placement.
- Interactive 3D geometry viewport that constructs volumetric meshes for rectangles, ellipses and lines, with orbit controls, zoom and adjustable depth.
- Open an uploaded library image directly in a 2D project; canvas images are stored as IndexedDB asset references instead of large base64 strings in project records.
- Sandboxed live HTML preview in the source editor; other source formats remain editable text and are not executed.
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

The 3D Studio builds and renders extruded visual geometry for supported 2D primitives (rectangles, ellipses and lines). It is an early-stage geometry viewport, not a complete general-purpose CAD/modeling system. Image analysis currently creates a contrast-based pixel mask and transparent cutout preview; it does not reconstruct a complete 3D model from arbitrary photographs. The Code Editor edits general text and source files. HTML can be previewed in a sandboxed frame with scripts disabled; arbitrary source code is not executed.

## Development status

This is an actively developed application. Advanced image-to-geometry reconstruction, robust 3D mesh editing, expanded asset management, cloud sync, and desktop packaging are not yet complete. Features should be tested locally before relying on them.
