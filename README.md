# The G Code Lab

A local-first workspace prototype for organizing CNC design projects and text-based preparation files.

## Current features

- Dark navy, electric-blue and chrome interface using the supplied brand assets.
- Local project creation, search, opening and deletion.
- Project text editor with local autosave, file import and export.
- Basic document checks for null characters and unusually long lines.
- Local machine-profile records for organizing workspace information.
- Local artwork previews with contrast-based transparent cutouts.
- Brightness, contrast and saturation adjustments with PNG export.
- Responsive layout for desktop and smaller screens.

## Development

Requirements: Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
npm run lint
npm run build
```

## Data and safety notes

Image cutouts are contrast-based visual edits and may need manual review on complex artwork.

Projects and profiles are stored in browser local storage. Clearing site data can remove them, so export important documents separately.

The editor checks are text-level checks only. They do not establish machine compatibility, validate a complete manufacturing workflow, or guarantee real-world operating safety. Machine profiles are organizational records; this prototype does not connect to or control physical equipment.

## Roadmap

The 2D/3D design workspace, geometry engine, toolpath visualization, deeper file validation, desktop packaging and separate product website remain future development stages.
