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

## Milestone 1

The first milestone includes:

- React and Vite project setup
- Tailwind CSS styling
- Responsive dashboard navigation
- Campaign dashboard
- Campaign creation dialog
- Placeholder campaign inspector and validation report pages
- Sample prospect CSV
- GitHub Actions build workflow

Data in the dashboard is intentionally local sample state. Persistence and validation are planned for later milestones.
