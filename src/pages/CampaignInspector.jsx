import Header from '../components/Header'
import { ClipboardPlus } from 'lucide-react'

function CampaignInspector() {
  return (
    <>
      <Header title="Campaign inspector" description="Upload leads and review message templates." />
      <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
        <div className="rounded-2xl border border-[#e2e8e1] bg-white px-5 py-12 shadow-[0_1px_2px_rgba(27,48,38,0.03)] sm:px-10 sm:py-16">
          <div className="mx-auto max-w-lg text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf3ec] text-[#3f7559]">
              <ClipboardPlus size={21} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71877a]">
              Campaign inspector
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-[-0.03em] text-[#21352E] sm:text-xl">
              No campaign is open
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-6 text-[#718078]">
              Create a campaign check from the dashboard first. CSV upload and template editing are planned for the next milestone.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

export default CampaignInspector
