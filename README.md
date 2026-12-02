# CampaignGuard

> Local-first campaign quality checks for outbound outreach templates and prospect data.

CampaignGuard is an independent MVP concept for outreach teams. It helps users find missing personalization fields, broken templates, duplicate messages, and invalid lead records before launching a campaign.

CampaignGuard does not send campaigns and does not integrate with any external sales platform.

## Development

Requirements:

- Node.js 22 or newer
- npm

Install and run:

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Current workbench

The campaign review workbench currently includes:

- Editable campaign drafts saved in browser local storage
- Multiple editable message steps with template-variable checks
- CSV upload and a downloadable sample list
- CSV replacement preview with an explicit confirmation before the current list is changed
- Map message-template fields to differently named CSV columns
- Step-aware message previews with missing-field highlights and clickable CSV-field insertion
- Warning indicators on message steps and automatic checks after template edits or confirmed CSV imports
- Filterable lead table with multi-select bulk exclusion and inclusion
- Campaign draft duplication and guarded deletion
- Searchable campaign switcher with clean blank-name fallbacks
- High-contrast slate and forest-green UI with restrained status colors
- Download of ready, non-excluded leads as CSV
- Full review report CSV with per-lead status and issue details, including excluded leads
- Per-lead personalized message previews
- Missing-field, invalid-email, duplicate-email, malformed-variable, and exact-duplicate-message checks
- Inline correction of missing personalization fields and email warnings; reversible lead exclusion
- A compact responsive review layout with a scrollable lead table

The sample campaign is clearly marked as demo data. All processing happens in the browser; the app does not send messages or connect to a sales platform.
CSV exports use corrected values and include only leads with no validation errors or warnings; excluded leads are omitted.

## Initial milestone

The first milestone includes:

- React and Vite project setup
- Tailwind CSS styling
- CampaignGuard wordmark and responsive application shell
- Campaign review workbench
- Sample prospect CSV
- GitHub Actions workflow for validation tests and production builds

Run the focused validation tests with `npm test`.
