import { useState } from 'react'
import { Plus, Search, MoreHorizontal, ArrowUpRight, Users, FileCheck2, AlertTriangle } from 'lucide-react'
import Header from '../components/Header'

const initialCampaigns = [
  {
    id: 1,
    name: 'Q4 Engineering Outreach',
    leads: 248,
    status: 'Needs review',
    updated: 'Updated today',
  },
  {
    id: 2,
    name: 'Recruitment - Growth Roles',
    leads: 86,
    status: 'Ready',
    updated: 'Updated yesterday',
  },
]

function Dashboard({ onNavigate }) {
  const [campaigns, setCampaigns] = useState(initialCampaigns)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [campaignName, setCampaignName] = useState('')

  const filteredCampaigns = campaigns.filter((campaign) =>
    campaign.name.toLowerCase().includes(search.toLowerCase()),
  )

  function createCampaign(event) {
    event.preventDefault()
    const name = campaignName.trim()
    if (!name) return

    setCampaigns((current) => [
      {
        id: Date.now(),
        name,
        leads: 0,
        status: 'Draft',
        updated: 'Created just now',
      },
      ...current,
    ])
    setCampaignName('')
    setDialogOpen(false)
  }

  return (
    <>
      <Header
        title="Campaigns"
        description="Check outreach data before a campaign is launched."
        action={
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus size={17} />
            <span className="hidden sm:inline">New campaign check</span>
            <span className="sm:hidden">New</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8">
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Campaign checks</p>
              <FileCheck2 size={18} className="text-slate-400" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-950">{campaigns.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Imported leads</p>
              <Users size={18} className="text-slate-400" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-950">
              {campaigns.reduce((total, campaign) => total + campaign.leads, 0)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Need review</p>
              <AlertTriangle size={18} className="text-amber-500" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-950">
              {campaigns.filter((campaign) => campaign.status === 'Needs review').length}
            </p>
          </div>
        </section>

        <section className="mt-7">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-slate-950">Recent campaign checks</h2>
            <label className="relative block sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search campaigns"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-3 focus:ring-indigo-100"
              />
            </label>
          </div>

          {filteredCampaigns.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="hidden grid-cols-[minmax(0,1fr)_120px_130px_36px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:grid">
                <span>Campaign</span>
                <span>Leads</span>
                <span>Status</span>
                <span />
              </div>
              {filteredCampaigns.map((campaign) => (
                <button
                  key={campaign.id}
                  type="button"
                  onClick={() => onNavigate('inspector')}
                  className="grid w-full grid-cols-[minmax(0,1fr)_36px] items-center gap-4 border-b border-slate-100 px-5 py-4 text-left last:border-b-0 hover:bg-slate-50 sm:grid-cols-[minmax(0,1fr)_120px_130px_36px]"
                >
                  <div>
                    <p className="font-medium text-slate-950">{campaign.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{campaign.updated}</p>
                  </div>
                  <p className="hidden text-sm text-slate-600 sm:block">{campaign.leads} leads</p>
                  <span
                    className={`hidden w-fit rounded-full px-2.5 py-1 text-xs font-medium sm:inline-flex ${
                      campaign.status === 'Ready'
                        ? 'bg-emerald-50 text-emerald-700'
                        : campaign.status === 'Needs review'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {campaign.status}
                  </span>
                  <MoreHorizontal size={18} className="text-slate-400" />
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <p className="font-medium text-slate-900">No campaigns found</p>
              <p className="mt-1 text-sm text-slate-500">Try a different search term.</p>
            </div>
          )}
        </section>
      </div>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 px-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-campaign-title"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <h2 id="create-campaign-title" className="text-lg font-semibold text-slate-950">
              Create campaign check
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Give this validation run a name you will recognize.
            </p>
            <form onSubmit={createCampaign} className="mt-5">
              <label htmlFor="campaign-name" className="text-sm font-medium text-slate-700">
                Campaign name
              </label>
              <input
                id="campaign-name"
                autoFocus
                value={campaignName}
                onChange={(event) => setCampaignName(event.target.value)}
                placeholder="e.g. April founder outreach"
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-3 focus:ring-indigo-100"
              />
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!campaignName.trim()}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Create
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Dashboard
