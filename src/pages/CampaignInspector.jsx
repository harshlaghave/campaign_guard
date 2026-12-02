import Header from '../components/Header'
import { ClipboardPlus } from 'lucide-react'

function CampaignInspector() {
  return (
    <>
      <Header title="Campaign inspector" description="Upload leads and review message templates." />
      <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8">
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <ClipboardPlus size={22} />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-950">No campaign is open</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Create a campaign check from the dashboard. CSV upload and template editing will be added in the next milestone.
          </p>
        </div>
      </div>
    </>
  )
}

export default CampaignInspector
