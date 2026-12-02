export const demoCampaign = {
  id: 'demo-engineering-outreach',
  name: 'Engineering leadership outreach',
  isDemo: true,
  headers: ['first_name', 'last_name', 'company_name', 'job_title', 'focus_area', 'email'],
  fieldMappings: {},
  templates: [
    {
      id: 'step-1',
      label: 'Step 1',
      body: 'Hi {{first_name}}, I noticed {{company_name}} is investing in {{focus_area}}. Would a brief conversation about your engineering workflow be useful?',
    },
    {
      id: 'step-2',
      label: 'Step 2',
      body: 'Hi {{first_name}}, I wanted to circle back on the work at {{company_name}} and your plans around {{focus_area}}. Open to a short chat?',
    },
  ],
  leads: [
    {
      id: 'demo-lead-1',
      fields: {
        first_name: 'Aarav',
        last_name: 'Menon',
        company_name: 'Cedar & Finch',
        job_title: 'VP of Engineering',
        focus_area: 'developer productivity',
        email: 'aarav.menon@example.com',
      },
      excluded: false,
    },
    {
      id: 'demo-lead-2',
      fields: {
        first_name: 'Priya',
        last_name: 'Sharma',
        company_name: '',
        job_title: 'Engineering Director',
        focus_area: 'platform reliability',
        email: 'priya.sharma@example.com',
      },
      excluded: false,
    },
    {
      id: 'demo-lead-3',
      fields: {
        first_name: 'Leila',
        last_name: 'Haddad',
        company_name: 'Northstar Bio',
        job_title: 'Chief Technology Officer',
        focus_area: 'research infrastructure',
        email: 'leila.haddad@example.com',
      },
      excluded: false,
    },
    {
      id: 'demo-lead-4',
      fields: {
        first_name: 'Nikhil',
        last_name: 'Rao',
        company_name: 'Fieldnotes',
        job_title: 'Head of Product Engineering',
        focus_area: 'shipping customer feedback',
        email: 'nikhil.rao@example.com',
      },
      excluded: false,
    },
    {
      id: 'demo-lead-5',
      fields: {
        first_name: 'Mara',
        last_name: 'Kovács',
        company_name: 'Lumen Freight',
        job_title: 'Engineering Manager',
        focus_area: 'modernizing dispatch tools',
        email: 'mara.kovacs@example.com',
      },
      excluded: false,
    },
  ],
  lastCheckedAt: null,
}

export function createEmptyCampaign(id, name) {
  return {
    id,
    name,
    isDemo: false,
    headers: [],
    fieldMappings: {},
    templates: [{ id: `${id}-step-1`, label: 'Step 1', body: '' }],
    leads: [],
    lastCheckedAt: null,
  }
}

export function createInitialWorkspace() {
  return {
    activeCampaignId: demoCampaign.id,
    campaigns: [demoCampaign],
  }
}
