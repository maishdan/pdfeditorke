# PDF Perfect Studio

create a pdf editor start by the editor tool where i upload pdf then edit then download BUILD PROMPT — PROFESSIONAL PDF EDITOR WEB APPLICATION

Build a production-quality web application called Daniwest PDF Studio — a modern, professional, browser-based PDF editor that allows users to upload, view, edit, annotate, organize, sign, protect, convert, save, and download PDF documents.

The application must have a polished SaaS interface, responsive design, excellent UX, fast document rendering, autosave, undo/redo, and a complete editing workflow.

The application must NOT merely display PDFs. It must provide a real editing workspace where users can make changes and export the resulting PDF.

1. PRODUCT NAME

Daniwest PDF Studio

Tagline:

“Edit. Sign. Organize. Export.”

Use a clean professional visual identity.

The application should feel like a combination of:

Adobe Acrobat

Smallpdf

PDFescape

Canva-style editing

Microsoft Office document editing

but with an original UI and branding.

2. MAIN USER FLOW

The primary workflow should be:

User opens the application.

User sees dashboard.

User clicks Upload PDF.

User selects a PDF from their computer.

PDF loads into the editor.

Application renders pages accurately.

User can zoom, navigate and edit the document.

User can add/edit text.

User can add images.

User can draw or annotate.

User can highlight content.

User can add signatures.

User can add stamps.

User can insert/delete/reorder pages.

User can search document text.

User can undo/redo changes.

Application autosaves the editing state.

User clicks Download PDF.

Application generates a new edited PDF.

User downloads the final document.

Never overwrite the original uploaded PDF unless the user explicitly chooses to replace it.

3. APPLICATION PAGES

Create these major pages:

Landing Page

Route:

/

Sections:

Hero

Features

How it works

Tools

Security

Pricing

FAQ

Call to action

Footer

Hero:

Edit PDFs. Your way.

Subtitle:

A powerful browser-based PDF editor for editing, signing, annotating, organizing and exporting documents.

Buttons:

Start Editing

Upload PDF

4. AUTHENTICATION

Implement authentication.

Support:

Email/password

Google authentication if configured

Password reset

Email verification

Logout

Session persistence

User profile should contain:

Name

Email

Profile photo

Account creation date

Plan

Storage usage

5. USER DASHBOARD

After login:

/dashboard

Create a professional dashboard.

Header:

Daniwest PDF Studio logo

Search

Notifications

Help

User profile

Sidebar:

Dashboard

My Documents

Recent

Starred

Shared

Templates

Trash

Settings

Main area:

Quick Actions

Large cards:

Upload PDF

Create PDF

Merge PDFs

Split PDF

Compress PDF

Convert PDF

Sign PDF

Edit PDF

6. DOCUMENT LIBRARY

Create a document-management system.

Each document should display:

Thumbnail

Filename

File size

Number of pages

Last modified

Created date

Owner

Status

Actions:

Open

Rename

Duplicate

Download

Share

Star

Move

Delete

Support:

Search

Sorting

Filtering

Grid view

List view

7. PDF EDITOR WORKSPACE

This is the most important part of the application.

Route:

/editor/:documentId

Create a professional three-section editor.

TOP TOOLBAR

Include:

Logo

Document name

Save status

Undo

Redo

Zoom

Search

Print

Share

Download

More options

Example:

[☰] Daniwest PDF Studio

Document.pdf

Saved ✓

Undo Redo

Zoom - 100% +

Search

Print

Share

DOWNLOAD PDF

8. LEFT SIDEBAR — PAGE THUMBNAILS

Display all PDF pages vertically.

Each thumbnail must show:

Page preview

Page number

Selection state

Actions:

Select

Multi-select

Delete

Duplicate

Rotate

Move

Bottom buttons:

+ Add Page

Insert PDF

9. CENTER — PDF CANVAS

Display the actual PDF.

Support:

Accurate rendering

Text selection

Object selection

Page scrolling

Zoom

Pan

Fit page

Fit width

Full screen

PDF pages should maintain their original proportions.

Do not distort documents.

10. RIGHT SIDEBAR — PROPERTIES

When an object is selected, show its properties.

For text:

Font

Font size

Font weight

Italic

Underline

Strikethrough

Alignment

Text color

Background

Opacity

Letter spacing

Line height

Position

Width

Height

Rotation

For images:

Width

Height

Position

Rotation

Opacity

Crop

Replace

Delete

For shapes:

Fill

Border

Border width

Opacity

Position

Size

Rotation

11. TEXT EDITING

Implement professional text editing.

Users must be able to:

Add text

Select text

Edit text

Move text

Resize text box

Delete text

Copy

Paste

Duplicate

Formatting:

Font family

Font size

Bold

Italic

Underline

Strikeout

Alignment

Text color

Highlight

Background

Line spacing

Letter spacing

Include common fonts:

Arial

Helvetica

Times New Roman

Courier

Georgia

Verdana

Trebuchet

Inter

Roboto

The application should preserve the original PDF text wherever technically possible.

IMPORTANT:

Do not simply place a white rectangle over existing text and pretend it has been edited.

Where actual PDF text replacement is technically possible, modify the PDF content.

When direct modification is not possible, clearly manage the edit as an overlay and ensure the exported result visually matches the editor.

12. ADD TEXT

Create a dedicated:

Add Text

tool.

User clicks anywhere on the PDF and types.

Support:

Text box

Auto resize

Dragging

Resizing

Rotation

13. IMAGE TOOL

Add:

Insert Image

Support:

PNG

JPG

JPEG

WebP

Functions:

Upload

Drag

Resize

Rotate

Crop

Flip

Opacity

Delete

Duplicate

Replace

Allow users to insert:

Logos

Photos

Signatures

Scanned documents

14. DRAWING TOOLS

Create:

Draw

Toolbar:

Pen

Pencil

Highlighter

Eraser

Line

Arrow

Controls:

Stroke width

Opacity

Color

Allow freehand drawing directly on the document.

15. SHAPES

Add:

Rectangle

Rounded rectangle

Circle

Ellipse

Triangle

Line

Arrow

Polygon

Properties:

Fill

Border

Border width

Opacity

Size

Position

Rotation

16. HIGHLIGHTING

Implement:

Highlight

Underline

Strikeout

Highlight colors should be selectable.

Allow users to modify or delete annotations.

17. COMMENTS AND NOTES

Add:

Comment

Sticky Note

Users can:

Add comment

Edit comment

Delete comment

Reply

Resolve

Display comments in the sidebar.

18. SIGNATURE TOOL

Create:

Sign PDF

Options:

Draw Signature

Canvas where user can draw signature.

Type Signature

Allow typed signature using handwriting-style fonts.

Upload Signature

Allow PNG/JPG upload.

Allow:

Resize

Move

Rotate

Delete

Include a clear distinction between an ordinary signature image/annotation and legally compliant digital signatures.

19. STAMP TOOL

Provide built-in stamps:

APPROVED

REJECTED

DRAFT

CONFIDENTIAL

COPY

REVIEWED

PAID

ORIGINAL

SAMPLE

DEMO

Allow custom stamps.

Users should be able to customize:

Text

Color

Size

Rotation

Opacity

20. PAGE MANAGEMENT

Implement complete page management.

Functions:

Add Page

Create blank page.

Delete Page

Delete selected pages.

Require confirmation before deletion.

Duplicate Page

Duplicate selected page.

Rotate

Rotate:

90°

180°

270°

Reorder

Drag and drop thumbnails.

Extract

Extract selected pages into a new PDF.

Insert

Insert another PDF into current document.

Replace

Replace selected page.

21. MERGE PDF

Create separate tool:

/tools/merge

Users can upload multiple PDFs.

Display:

PDF 1
PDF 2
PDF 3
PDF 4

Allow drag-and-drop ordering.

Button:

MERGE PDF

Generate downloadable merged PDF.

22. SPLIT PDF

Create:

/tools/split

Options:

Split every page

Split selected pages

Extract page range

Example:

Pages 1-5

Pages 6-10

Generate separate PDFs.

23. COMPRESS PDF

Create:

/tools/compress

Allow compression levels:

Low compression

Recommended

Maximum compression

Show:

Original size

Compressed size

Estimated reduction

Allow download.

24. PDF TOOLS

Create a Tools page containing:

Edit PDF

Merge PDF

Split PDF

Compress PDF

PDF to Word

PDF to Excel

PDF to JPG

JPG to PDF

PNG to PDF

Word to PDF

Excel to PDF

PowerPoint to PDF

Rotate PDF

Delete PDF pages

Extract PDF pages

Protect PDF

Unlock PDF where authorized

Sign PDF

Watermark PDF

OCR PDF

Only expose conversion tools when the necessary backend/library support is available.

25. OCR

Implement OCR for scanned PDFs where possible.

OCR should:

Detect text

Generate searchable text

Preserve page appearance

Allow text search

Allow text selection where technically possible

Show:

Recognizing text…

with progress.

26. SEARCH

Create document search.

Search bar:

Search this document...

Support:

Find

Highlight results

Next result

Previous result

Number of matches

If technically supported:

Find & Replace

27. WATERMARK

Create:

Watermark PDF

Allow:

Text watermark

Image watermark

Settings:

Text

Font

Size

Opacity

Rotation

Position

Every page / selected pages

Example:

CONFIDENTIAL

28. PDF SECURITY

Create:

Protect PDF

Features:

Password protection

Encryption where supported

Printing permissions

Copying permissions

Editing permissions

Do not claim security features are cryptographically enforced unless the generated PDF actually implements them.

29. REDACTION

Create:

Redact

Allow users to mark sensitive content for permanent removal.

Workflow:

Select sensitive area.

Mark for redaction.

Show preview.

Confirm.

Permanently remove underlying content where supported.

Export new PDF.

Clearly warn:

Redaction permanently removes selected information from the exported document.

Do not implement redaction as merely drawing a black rectangle over text.

30. METADATA EDITOR

Create:

Document Properties

Allow editing:

Title

Author

Subject

Keywords

Creator

Producer

Allow:

Remove Metadata

31. AUTOSAVE

Automatically save editor state.

Display:

Saving...

then:

Saved ✓

Do not lose edits if the browser refreshes.

Store:

Document ID

Page changes

Objects

Text

Annotations

Images

Signatures

Page ordering

Metadata

32. UNDO / REDO

Implement a reliable history system.

Every major editing operation should create a history state.

Examples:

Add text

→ Move text

→ Resize text

→ Add image

→ Delete object

→ Rotate page

The user should be able to undo and redo multiple actions.

Keyboard shortcuts:

Ctrl + Z

Ctrl + Y

or:

Ctrl + Shift + Z

where appropriate.

33. KEYBOARD SHORTCUTS

Implement:

Ctrl + Z = Undo

Ctrl + Y = Redo

Ctrl + S = Save

Ctrl + F = Search

Delete = Delete selected object

Esc = Exit current tool

Ctrl + C = Copy

Ctrl + V = Paste

Ctrl + X = Cut

Ctrl + D = Duplicate

34. DOWNLOAD SYSTEM

Create a highly visible:

DOWNLOAD PDF

button.

When clicked:

Validate document.

Apply all edits.

Generate final PDF.

Preserve page dimensions.

Preserve annotations where supported.

Embed images.

Apply signatures/stamps.

Apply metadata.

Apply security settings.

Generate final file.

Download automatically.

Filename example:

document-edited.pdf

If original filename is:

contract.pdf

download:

contract-edited.pdf

35. SAVE AS

Allow:

Save As

Options:

PDF

New document

Duplicate

Never unexpectedly overwrite the original.

36. PRINT

Implement browser/system print support.

Button:

Print

Before printing, allow:

Current page

All pages

Page range

37. SHARE

Create document sharing.

Allow:

Generate share link

Set permission:

View

Comment

Edit

Allow link expiration where supported.

Allow owner to revoke access.

38. FILE STORAGE

Use secure cloud storage.

Store:

Original PDF

Edited PDF

Editor state

Thumbnails

User information

Document metadata

Use secure access controls.

Users must only access documents they own or have been granted permission to access.

39. DATABASE

Create database tables such as:

users

documents

document_versions

document_pages

editor_objects

annotations

signatures

shares

comments

templates

subscriptions

activity_logs

Each document should have:

id

user_id

filename

original_file_url

current_file_url

file_size

page_count

status

created_at

updated_at

40. DOCUMENT VERSIONING

Implement version history.

Example:

Version 1

Version 2

Version 3

Version 4

Allow users to:

View version

Restore version

Download version

Do not permanently destroy previous versions unless the user deletes them.

41. DRAG AND DROP

Support drag-and-drop for:

PDFs

Images

Additional PDFs

Pages

Show a clear upload area.

42. ERROR HANDLING

Create friendly error messages.

Examples:

Unable to open PDF

This PDF appears to be corrupted.

This file is too large.

Something went wrong while exporting your PDF. Please try again.

Never expose raw server errors to normal users.

43. LOADING STATES

Use professional loading indicators.

Examples:

Uploading...

Loading PDF...

Rendering pages...

Processing document...

Applying changes...

Generating PDF...

Preparing download...

44. RESPONSIVE DESIGN

Desktop should be the primary experience.

Also support:

Laptop

Tablet

Mobile

On mobile, replace the three-column editor with:

Document canvas

Bottom toolbar

Slide-out properties panel

Slide-out page panel

45. DARK MODE

Support:

Light mode

Dark mode

System mode

Editor canvas should remain easy to read in both modes.

46. ACCESSIBILITY

Implement:

Keyboard navigation

Proper buttons

ARIA labels

Focus states

Screen-reader-friendly controls

Good contrast

Accessible dialogs

Accessible tooltips

47. TOOLTIP SYSTEM

Every toolbar icon should have a tooltip.

Examples:

Hover:

Undo (Ctrl+Z)

Add Text

Insert Image

Draw

Highlight

Signature

Stamp

Delete

48. RIGHT-CLICK CONTEXT MENU

When an editable object is selected, support context actions:

Copy

Cut

Paste

Duplicate

Bring Forward

Send Backward

Delete

49. SECURITY

Implement strong security practices.

Requirements:

Authentication

Authorization

Secure document URLs

File type validation

File size validation

Malware-aware upload architecture

Rate limiting

Secure storage

Database row-level security where applicable

No exposure of private documents

Secure deletion

Audit logging

Never trust client-side authorization.

50. PRIVACY

Add a privacy section explaining:

How documents are stored

How long files are retained

How users delete documents

Whether documents are processed server-side

Whether documents are used for AI/model training

Do not claim that files are automatically deleted after a certain period unless the backend actually implements that policy.

51. PRICING SYSTEM

Prepare the application for SaaS subscriptions.

Plans:

FREE

Limited documents

Limited storage

Basic editing

Basic annotations

PRO

Larger files

More storage

Advanced editing

OCR

Signatures

Advanced PDF tools

Version history

BUSINESS

Team accounts

Shared documents

Permissions

Collaboration

Larger storage

Admin controls

Make the pricing system configurable rather than hard-coded.

52. ADMIN DASHBOARD

Create:

/admin

Admin features:

Users

Documents

Storage usage

Subscriptions

Reports

Activity logs

System health

Failed jobs

Support tickets

Admin must have proper authorization.

53. ANALYTICS

Track:

PDFs uploaded

PDFs edited

PDFs downloaded

PDFs merged

PDFs compressed

PDFs converted

Storage usage

Active users

New users

Failed processing jobs

Do not collect unnecessary personal document content for analytics.

54. BACKEND PROCESSING

Separate heavy PDF processing from the frontend.

Frontend:

UI

PDF viewer

Editor state

User interaction

Backend:

PDF generation

PDF merging

PDF splitting

PDF compression

OCR

conversion

encryption

file processing

Use background jobs/queues for expensive processing if necessary.

Show job progress to users.

55. TECHNOLOGY STACK

Use a modern architecture.

Frontend:

React

TypeScript

Vite

Tailwind CSS

shadcn/ui

PDF rendering:

PDF.js

PDF manipulation:

pdf-lib where suitable

Canvas/editor layer:

Fabric.js or Konva where appropriate

Backend:

Node.js

TypeScript

Database:

PostgreSQL

Authentication:

Supabase Auth or another secure authentication provider

Storage:

Supabase Storage or secure S3-compatible object storage

Do not introduce unnecessary technologies.

56. IMPORTANT PDF ENGINEERING REQUIREMENT

The editor must maintain a distinction between:

Original PDF content

Editable overlay objects

Annotations

Page transformations

Exported PDF

When exporting, correctly transform browser coordinates into PDF coordinates.

Account for:

PDF page dimensions

DPI

zoom

rotation

scaling

coordinate systems

page offsets

The downloaded PDF must visually match what the user sees in the editor.

57. LARGE PDF PERFORMANCE

Optimize performance.

For large documents:

Lazy-render pages

Render visible pages first

Generate thumbnails separately

Avoid loading every high-resolution page simultaneously

Use workers where appropriate

Cache rendered pages

Debounce autosave

Compress preview images

Do not freeze the browser when opening a large PDF.

58. MOBILE EDITOR

Mobile bottom toolbar:

Select | Text | Draw | Image | Sign | More

Page thumbnails should open as a drawer.

Properties should open as a bottom sheet.

59. DESIGN SYSTEM

Use:

Clean white/neutral workspace

Professional dark toolbar

Rounded cards

Subtle shadows

Consistent spacing

Modern icons

Smooth animations

Clear typography

Do NOT make the application look like a generic template.

The PDF canvas should remain the visual focus.

60. HOME DASHBOARD DESIGN

Create a welcome section:

Good morning, [Name]

What would you like to do today?

Then:

[ Upload PDF ]

[ Edit PDF ]

[ Merge PDFs ]

[ Compress ]

[ Sign PDF ]

[ Convert ]

Below:

Recent Documents

with document cards.

61. EMPTY STATES

Example:

No documents yet

Upload your first PDF and start editing.

Button:

Upload PDF

62. CONFIRMATION DIALOGS

For destructive actions:

Delete document?

Delete page?

Delete annotation?

Discard unsaved changes?

Always provide:

Cancel

Confirm

63. NOTIFICATIONS

Create toast notifications:

PDF uploaded successfully

Changes saved

PDF exported successfully

Document deleted

Share link created

Use errors appropriately.

64. SAMPLE DOCUMENT MODE

For demonstrations, include clearly labeled sample documents.

Any demo content must be visibly marked:

DEMO / SAMPLE — NOT AN OFFICIAL DOCUMENT

Do not create functionality intended to alter official verification systems, government records, certificates, IDs, licenses, receipts, or other documents in a way that falsely changes their authenticity, date, issuer, verification status, or provenance.

The editor itself can provide legitimate general-purpose editing functionality.

65. FIRST VERSION / MVP PRIORITY

Build the application in this order:

Phase 1

Authentication

Dashboard

PDF upload

PDF rendering

Page thumbnails

Zoom

Download

Basic text overlay

Image insertion

Drawing

Highlight

Undo/redo

Phase 2

Page management

Merge

Split

Compress

Signatures

Stamps

Watermarks

Search

Metadata

Phase 3

OCR

PDF conversion

Sharing

Comments

Version history

Collaboration

Phase 4

Billing

Teams

Admin

Analytics

Advanced security

66. CRITICAL REQUIREMENT FOR LOVABLE

Do not create fake buttons that do nothing.

Every visible feature should either:

Work completely, or

Be clearly marked as “Coming Soon”.

Do not implement a button that only displays a success message without actually performing the operation.

If a requested PDF capability cannot be reliably implemented using the selected libraries, create the UI and backend architecture for it but mark the feature appropriately rather than pretending it works.

67. FINAL QUALITY REQUIREMENT

The finished product should feel like a real commercial SaaS application.

It must have:

No broken buttons

No dead links

No placeholder lorem ipsum

No fake processing

No console errors

Responsive UI

Proper loading states

Proper error states

Secure authentication

Secure document access

Real PDF rendering

Real PDF export

Real editing functionality

Professional navigation

Clean animations

Excellent typography

Consistent components

Before considering the application complete, test:

Upload PDF

Open PDF

Navigate pages

Zoom

Add text

Move text

Add image

Draw

Highlight

Add signature

Undo

Redo

Delete object

Reorder pages

Delete page

Add page

Save

Download

Reload document

Confirm edits remain

Test large PDF

Test mobile layout

Test authentication

Test unauthorized document access

Test export

The final result should be a polished, production-ready Daniwest PDF Studio rather than a simple PDF viewer.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://pdfeditorke.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bb9712c9-5d01-4c4b-bffb-6fd6a5f75df7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
