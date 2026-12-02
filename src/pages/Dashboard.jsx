import { useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  FileCheck2,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react'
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
  const importedLeadCount = campaigns.reduce((total, campaign) => total + campaign.leads, 0)
  const campaignsNeedingReview = campaigns.filter((campaign) => campaign.status === 'Needs review').length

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
        title="Campaign checks"
        description="Review the details before your first message goes out."
        action={
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="flex min-h-10 items-center gap-2 rounded-lg bg-[#245C4B] px-3 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#194b3b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E7964] sm:px-3.5 sm:text-sm"
          >
            <Plus size={17} aria-hidden="true" />
            <span className="hidden min-[380px]:inline">New check</span>
            <span className="min-[380px]:hidden">New</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4" aria-label="Campaign summary">
          <div className="rounded-xl border border-[#e2e8e1] bg-white p-4 shadow-[0_1px_2px_rgba(27,48,38,0.03)] sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-[#68776f] sm:text-[13px]">Campaign checks</p>
              <FileCheck2 size={17} strokeWidth={1.8} className="text-[#829087]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-[30px] font-semibold leading-none tracking-[-0.05em] text-[#21352E]">
              {campaigns.length}
            </p>
            <p className="mt-2 text-[11px] text-[#89948d]">Created in this workspace</p>
          </div>
          <div className="rounded-xl border border-[#e2e8e1] bg-white p-4 shadow-[0_1px_2px_rgba(27,48,38,0.03)] sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-[#68776f] sm:text-[13px]">Imported leads</p>
              <Users size={17} strokeWidth={1.8} className="text-[#829087]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-[30px] font-semibold leading-none tracking-[-0.05em] text-[#21352E]">
              {importedLeadCount.toLocaleString()}
            </p>
            <p className="mt-2 text-[11px] text-[#89948d]">Across all campaign checks</p>
          </div>
          <div className="rounded-xl border border-[#e2e8e1] bg-white p-4 shadow-[0_1px_2px_rgba(27,48,38,0.03)] sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-[#68776f] sm:text-[13px]">Needs review</p>
              <AlertTriangle size={17} strokeWidth={1.8} className="text-[#b4793c]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-[30px] font-semibold leading-none tracking-[-0.05em] text-[#21352E]">
              {campaignsNeedingReview}
            </p>
            <p className="mt-2 text-[11px] text-[#89948d]">Worth another look before launch</p>
          </div>
        </section>

        <section className="mt-8 sm:mt-10">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-[#263A32] sm:text-base">
                  Recent campaign checks
                </h2>
                <span className="rounded-full border border-[#e1e8df] bg-[#eef3ec] px-2 py-0.5 text-[10px] font-medium text-[#5b7163]">
                  Sample workspace
                </span>
              </div>
              <p className="mt-1.5 text-[12px] text-[#7d8981]">A quick look at the campaigns you’ve checked recently.</p>
            </div>
            <label className="relative block w-full sm:max-w-[260px]">
              <span className="sr-only">Search campaigns</span>
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#89958d]" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search campaigns"
                className="min-h-10 w-full rounded-lg border border-[#dfe6de] bg-white py-2 pl-9 pr-3 text-[13px] text-[#263831] outline-none transition placeholder:text-[#9aa49e] focus:border-[#79a18c] focus:ring-3 focus:ring-[#e5eee7]"
              />
            </label>
          </div>

          {filteredCampaigns.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-[#e2e8e1] bg-white shadow-[0_2px_8px_rgba(27,48,38,0.025)]">
              {filteredCampaigns.map((campaign) => (
                <button
                  key={campaign.id}
                  type="button"
                  onClick={() => onNavigate('inspector')}
                  className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b border-[#edf0eb] px-4 py-4 text-left last:border-b-0 transition-colors hover:bg-[#fafbf8] focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3E7964] sm:px-5 sm:py-[18px]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-[#2b3d35] sm:text-sm">{campaign.name}</p>
                    <p className="mt-1 text-[11px] text-[#89948d]">{campaign.updated}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5 sm:hidden">
                      <span className="text-[11px] text-[#6d7a72]">{campaign.leads.toLocaleString()} leads</span>
                      <StatusBadge status={campaign.status} />
                    </div>
                  </div>
                  <div className="flex items-center gap-5">
                    <span className="hidden text-[12px] text-[#68776f] sm:inline">
                      {campaign.leads.toLocaleString()} leads
                    </span>
                    <span className="hidden sm:inline-flex">
                      <StatusBadge status={campaign.status} />
                    </span>
                    <ArrowUpRight
                      size={17}
                      strokeWidth={1.8}
                      className="text-[#9aa59e] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#396d56]"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#d7e0d6] bg-white px-5 py-12 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f4ee] text-[#72877a]">
                <Search size={17} aria-hidden="true" />
              </div>
              <p className="mt-3 text-[13px] font-semibold text-[#31443a]">No campaigns found</p>
              <p className="mt-1 text-[12px] text-[#7d8981]">Try a different search term.</p>
            </div>
          )}
        </section>
      </div>

      {dialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#20342d]/25 px-4 py-5 backdrop-blur-[2px]"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialogOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-campaign-title"
            className="my-auto max-h-[calc(100dvh-2.5rem)] w-full max-w-[440px] overflow-y-auto rounded-2xl border border-[#e0e7df] bg-white p-5 shadow-[0_18px_70px_rgba(27,48,38,0.18)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf3ec] text-[#3f7559]">
                  <Check size={18} strokeWidth={2.2} aria-hidden="true" />
                </div>
                <h2 id="create-campaign-title" className="text-lg font-semibold tracking-[-0.03em] text-[#21352E]">
                  Create campaign check
                </h2>
                <p className="mt-1 text-[13px] leading-5 text-[#718078]">
                  Start with a name. You can add templates and leads next.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-[#748178] hover:bg-[#f1f4ef] focus-visible:outline-2 focus-visible:outline-[#3E7964]"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={createCampaign} className="mt-5">
              <label htmlFor="campaign-name" className="text-[13px] font-medium text-[#405148]">
                Campaign name
              </label>
              <input
                id="campaign-name"
                autoFocus
                value={campaignName}
                onChange={(event) => setCampaignName(event.target.value)}
                placeholder="e.g. April founder outreach"
                className="mt-2 min-h-11 w-full rounded-lg border border-[#dce4da] px-3 py-2 text-[13px] text-[#263831] outline-none placeholder:text-[#a0aaa3] focus:border-[#79a18c] focus:ring-3 focus:ring-[#e5eee7]"
              />
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  className="min-h-10 rounded-lg border border-[#dce4da] px-3.5 py-2 text-[13px] font-medium text-[#4c5c53] transition hover:bg-[#f7f9f6] focus-visible:outline-2 focus-visible:outline-[#3E7964]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!campaignName.trim()}
                  className="flex min-h-10 items-center gap-1.5 rounded-lg bg-[#245C4B] px-3.5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#194b3b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E7964] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Create
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

function StatusBadge({ status }) {
  const statusStyles = {
    Ready: 'border-[#d7e7d8] bg-[#eff6ee] text-[#38684a]',
    'Needs review': 'border-[#eee0c9] bg-[#fbf4e8] text-[#8a6232]',
    Draft: 'border-[#e1e5e0] bg-[#f4f6f3] text-[#68766d]',
  }

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[10px] font-medium leading-4 sm:px-2.5 sm:text-[11px] ${
        statusStyles[status] || statusStyles.Draft
      }`}
    >
      {status}
    </span>
  )
}

export default Dashboard
