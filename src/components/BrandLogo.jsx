function BrandLogo({ compact = false }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <img
        src="/campaignguard-mark.svg"
        alt=""
        aria-hidden="true"
        className="h-10 w-10 shrink-0"
      />
      <div className="min-w-0">
        <p className="truncate text-lg font-semibold tracking-[-0.035em] text-slate-900">
          CampaignGuard
        </p>
        {!compact && <p className="mt-0.5 text-[13px] text-slate-600">Message quality checks</p>}
      </div>
    </div>
  )
}

export default BrandLogo
