# Implementation Plan - Phase 1: Core PDF Editing Flow

Implement the end-to-end "Upload -> Edit -> Download" workflow for Daniwest PDF Studio.

## User Review Required

> [!IMPORTANT]
> The current project already contains a robust `useEditor` hook and PDF processing logic in `src/lib/pdf/`. This plan focuses on building the **UI Workspace** to house these features.

## Proposed Changes

### Routing & Navigation
- [NEW] `src/routes/editor.$documentId.tsx`: The main editor workspace route.
- [MODIFY] `src/routes/index.tsx`: Update landing page with "Start Editing" and "Upload PDF" triggers.

### Editor Workspace Components
- [NEW] `src/components/editor/EditorToolbar.tsx`: Top bar with zoom, undo/redo, and Download button.
- [NEW] `src/components/editor/ThumbnailSidebar.tsx`: Left sidebar for page navigation and management.
- [NEW] `src/components/editor/PropertiesSidebar.tsx`: Right sidebar for editing object properties (colors, fonts, etc.).
- [NEW] `src/components/editor/PdfCanvas.tsx`: The main rendering area where PDF pages and editable objects are displayed.

### Core Logic Integration
- Wire up `useEditor` state to the new UI components.
- Implement the "Download" trigger calling `exportPdf` and `downloadBytes`.
- Ensure "Phase 1" tools (Text, Image, Draw, Highlight) are selectable in the toolbar.

## Verification Plan

### Automated Tests
- N/A (Focusing on UI implementation first)

### Manual Verification
1. Open the landing page.
2. Upload a sample PDF.
3. Verify pages render in the thumbnails and main canvas.
4. Add a text object, move it, and change its color.
5. Draw a highlight over text.
6. Click "Download PDF" and verify the resulting file contains the edits.
7. Verify Undo/Redo functionality works with keyboard shortcuts and buttons.
