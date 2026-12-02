import { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  CirclePlus,
  Copy,
  Download,
  FileUp,
  LoaderCircle,
  MoreHorizontal,
  Play,
  Search,
  Trash2,
} from 'lucide-react'
import BrandLogo from '../components/BrandLogo'
import LeadTable from '../components/LeadTable'
import ReviewPanel from '../components/ReviewPanel'
import WorkflowNavigation from '../components/WorkflowNavigation'

function CampaignInspector({
  campaign,
  campaigns,
  summary,
  results,
  templates,
  selectedLead,
  selectedResult,
  selectedLeadId,
  activeTemplateIndex,
  saveStatus,
  storageError,
  importError,
  importing,
  pendingImport,
  exportError,
  feedback,
  onCampaignNameChange,
  onCampaignSelect,
  onDuplicateCampaign,
  onDeleteCampaign,
  onTemplateSelect,
  onTemplateChange,
  onAddTemplate,
  onRemoveTemplate,
  onImportCsv,
  onConfirmCsvImport,
  onCancelCsvImport,
  onExportReadyLeads,
  onExportReviewReport,
  onSelectLead,
  onSetLeadsExcluded,
  onUpdateLeadField,
  onMapTemplateField,
  canQuickFixDuplicateMessages,
  onFixDuplicateMessage,
  onToggleLeadExcluded,
  onRunChecks,
  onCreateCampaign,
}) {
  const [activeWorkflowStep, setActiveWorkflowStep] = useState('campaign')
  const [newCampaignOpen, setNewCampaignOpen] = useState(false)
  const [newCampaignName, setNewCampaignName] = useState('')
  const [campaignNameDraft, setCampaignNameDraft] = useState(campaign.name)
  const [deleteCampaignOpen, setDeleteCampaignOpen] = useState(false)
  const [campaignMenuOpen, setCampaignMenuOpen] = useState(false)
  const [campaignSearch, setCampaignSearch] = useState('')
  const fileInputRef = useRef(null)
  const campaignActionsRef = useRef(null)
  const campaignSwitcherRef = useRef(null)
  const campaignSwitcherTriggerRef = useRef(null)
  const templateTextareaRef = useRef(null)
  const activeTemplate = campaign.templates[activeTemplateIndex]
  const selectableCampaigns = campaigns.filter(
    (item) => item && typeof item.id === 'string' && item.id.trim(),
  )
  const filteredCampaigns = selectableCampaigns.filter((item) =>
    getCampaignDisplayName(item.name).toLowerCase().includes(campaignSearch.trim().toLowerCase()),
  )
  const importTargetCampaign = pendingImport
    ? campaigns.find((item) => item.id === pendingImport.campaignId)
    : null

  useEffect(() => {
    setActiveWorkflowStep('campaign')
  }, [campaign.id])

  useEffect(() => {
    setCampaignNameDraft(campaign.name)
  }, [campaign.id, campaign.name])

  useEffect(() => {
    function closeMenusOutside(event) {
      if (campaignSwitcherRef.current && !campaignSwitcherRef.current.contains(event.target)) {
        setCampaignMenuOpen(false)
      }
      if (campaignActionsRef.current && !campaignActionsRef.current.contains(event.target)) {
        campaignActionsRef.current.open = false
      }
    }

    function handleMenuKeyDown(event) {
      if (event.key === 'Escape' && campaignMenuOpen) {
        setCampaignMenuOpen(false)
        campaignSwitcherTriggerRef.current?.focus()
      }
      if (event.key === 'Escape' && campaignActionsRef.current?.open) {
        campaignActionsRef.current.open = false
      }
    }

    document.addEventListener('pointerdown', closeMenusOutside)
    document.addEventListener('keydown', handleMenuKeyDown)
    return () => {
      document.removeEventListener('pointerdown', closeMenusOutside)
      document.removeEventListener('keydown', handleMenuKeyDown)
    }
  }, [campaignMenuOpen])

  useEffect(() => {
    if (!campaignMenuOpen) setCampaignSearch('')
  }, [campaignMenuOpen])

  const stepWarnings = campaign.templates.map((template, index) =>
    results.some(
      (result) =>
        !result.excluded &&
        result.steps[index]?.issues.some((issue) => issue.severity === 'warning'),
    ),
  )

  function navigateToSection(sectionId) {
    setActiveWorkflowStep(sectionId)
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handleCreateCampaign(event) {
    event.preventDefault()
    const name = newCampaignName.trim()
    if (!name) return
    onCreateCampaign(name)
    setCampaignNameDraft(name)
    setNewCampaignName('')
    setNewCampaignOpen(false)
    setActiveWorkflowStep('campaign')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function commitCampaignName() {
    const name = campaignNameDraft.trim()
    if (!name) {
      setCampaignNameDraft(campaign.name)
      return
    }
    onCampaignNameChange(name)
  }

  function handleCampaignSelect(campaignId) {
    const selectedCampaign = campaigns.find((item) => item.id === campaignId)
    if (selectedCampaign) setCampaignNameDraft(selectedCampaign.name)
    onCampaignSelect(campaignId)
    setCampaignMenuOpen(false)
    campaignSwitcherTriggerRef.current?.focus()
  }

  function closeCampaignMenu() {
    setCampaignMenuOpen(false)
    campaignSwitcherTriggerRef.current?.focus()
  }

  function insertTemplateVariable(header) {
    if (!activeTemplate) return
    const textarea = templateTextareaRef.current
    const body = activeTemplate.body
    const start = textarea?.selectionStart ?? body.length
    const end = textarea?.selectionEnd ?? start
    const leadingSpace = start > 0 && !/\s$/.test(body.slice(0, start)) ? ' ' : ''
    const trailingSpace = end < body.length && !/^\s/.test(body.slice(end)) ? ' ' : ''
    const token = `${leadingSpace}{{${header}}}${trailingSpace}`

    onTemplateChange(
      activeTemplate.id,
      `${body.slice(0, start)}${token}${body.slice(end)}`,
    )
    window.requestAnimationFrame(() => {
      textarea?.focus()
      textarea?.setSelectionRange(start + token.length, start + token.length)
    })
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (file) onImportCsv(file)
    event.target.value = ''
  }

  function handleSelectLead(leadId) {
    onSelectLead(leadId)
    if (window.innerWidth < 1024) {
      setActiveWorkflowStep('review')
      document.getElementById('review')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function handleRunChecks() {
    onRunChecks()
    if (window.innerWidth < 1024 && summary.total > 0) {
      setActiveWorkflowStep('review')
      document.getElementById('review')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-4 py-3 sm:px-7 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <BrandLogo compact />
            <span aria-hidden="true" className="hidden h-8 border-l border-[#E2E8F0] sm:block" />
            <div className="relative min-w-0" ref={campaignSwitcherRef}>
              <button
                ref={campaignSwitcherTriggerRef}
                type="button"
                aria-label={`Current campaign: ${getCampaignDisplayName(campaign.name)}`}
                aria-haspopup="listbox"
                aria-expanded={campaignMenuOpen}
                aria-controls="campaign-switcher-list"
                onClick={() => setCampaignMenuOpen((isOpen) => !isOpen)}
                title={getCampaignDisplayName(campaign.name)}
                className="flex min-h-10 max-w-[280px] min-w-0 items-center gap-1 rounded px-2 py-1 text-left text-lg font-semibold text-slate-900 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#14532D]"
              >
                <span className="max-w-[240px] truncate whitespace-nowrap">
                  {getCampaignDisplayName(campaign.name)}
                </span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`shrink-0 text-slate-400 transition-transform ${campaignMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {campaignMenuOpen && (
                <div className="absolute left-0 top-full z-50 mt-2 flex max-h-[min(70vh,440px)] w-[min(92vw,360px)] min-w-[280px] flex-col rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  {selectableCampaigns.length > 4 && (
                    <label className="relative mb-1.5 block">
                      <Search
                        size={14}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <span className="sr-only">Search campaigns</span>
                      <input
                        type="search"
                        autoFocus
                        value={campaignSearch}
                        onChange={(event) => setCampaignSearch(event.target.value)}
                        placeholder="Search campaigns"
                        className="min-h-10 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-500 focus:border-[#14532D] focus:ring-2 focus:ring-emerald-900/10"
                      />
                    </label>
                  )}
                  <div
                    id="campaign-switcher-list"
                    role="listbox"
                    aria-label="Saved campaigns"
                    className="min-h-0 flex-1 overflow-y-auto"
                  >
                    {filteredCampaigns.length > 0 ? (
                      filteredCampaigns.map((item) => {
                        const isActive = item.id === campaign.id
                        const leadCount = item.leads.length
                        const stepCount = item.templates.length
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onClick={() => handleCampaignSelect(item.id)}
                            className={`flex min-h-14 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                              isActive
                                ? 'bg-emerald-50/70 text-emerald-950'
                                : 'text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">
                                {getCampaignDisplayName(item.name)}
                              </span>
                              <span className="mt-0.5 block text-xs text-slate-500">
                                {leadCount} {leadCount === 1 ? 'lead' : 'leads'} · {stepCount}{' '}
                                {stepCount === 1 ? 'step' : 'steps'}
                              </span>
                            </span>
                            {isActive && <Check size={16} aria-hidden="true" className="shrink-0" />}
                          </button>
                        )
                      })
                    ) : (
                      <p className="px-2.5 py-4 text-center text-[13px] text-slate-600">
                        No campaigns match that search.
                      </p>
                    )}
                  </div>
                  <div className="sticky bottom-0 mt-1.5 border-t border-slate-100 bg-white pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        closeCampaignMenu()
                        setNewCampaignOpen(true)
                      }}
                      className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm font-medium text-[#14532D] transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-[#14532D]"
                    >
                      <CirclePlus size={15} aria-hidden="true" />
                      Create new draft
                    </button>
                  </div>
                </div>
              )}
            </div>
            <CampaignStatus summary={summary} checked={Boolean(campaign.lastCheckedAt)} />
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <p
              aria-live="polite"
              className={`mr-auto max-w-[150px] truncate text-xs sm:mr-1 sm:max-w-none ${
                storageError ? 'text-[#B91C1C]' : 'text-[#475569]'
              }`}
            >
              {storageError ? 'Local save unavailable' : saveStatus}
            </p>
            <details ref={campaignActionsRef} className="relative">
              <summary
                aria-label="More campaign actions"
                title="More campaign actions"
                className="flex min-h-9 w-9 list-none items-center justify-center rounded border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#14532D] [&::-webkit-details-marker]:hidden"
              >
                <MoreHorizontal size={16} aria-hidden="true" />
              </summary>
              <div className="absolute right-0 top-full z-40 mt-1 min-w-[180px] border border-[#E2E8F0] bg-white py-1 shadow-[0_8px_24px_rgba(32,37,34,0.12)]">
                <button
                  type="button"
                  onClick={() => {
                    campaignActionsRef.current.open = false
                    const name = onDuplicateCampaign()
                    if (name) setCampaignNameDraft(name)
                  }}
                  className="flex min-h-10 w-full items-center gap-2 px-3 text-left text-sm text-slate-700 hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#14532D]"
                >
                  <Copy size={13} aria-hidden="true" />
                  Duplicate campaign
                </button>
                <button
                  type="button"
                  disabled={campaigns.length <= 1}
                  title={campaigns.length <= 1 ? 'Keep at least one campaign draft.' : undefined}
                  onClick={() => {
                    campaignActionsRef.current.open = false
                    setDeleteCampaignOpen(true)
                  }}
                  className="flex min-h-10 w-full items-center gap-2 px-3 text-left text-sm text-[#B91C1C] hover:bg-[#FEF2F2] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={13} aria-hidden="true" />
                  Delete campaign
                </button>
              </div>
            </details>
            <button
              type="button"
              onClick={handleRunChecks}
              className="inline-flex min-h-10 items-center gap-1.5 rounded bg-[#14532D] px-3 text-sm font-semibold text-white transition hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] sm:px-3.5"
            >
              <Play size={13} aria-hidden="true" />
              <span className="hidden min-[360px]:inline">Run checks</span>
              <span className="min-[360px]:hidden">Run</span>
            </button>
          </div>
        </div>
        {storageError && (
          <p role="alert" className="mx-auto max-w-[1480px] px-4 pb-2 text-[13px] text-[#B91C1C] sm:px-7 lg:px-8">
            {storageError}
          </p>
        )}
      </header>

      <WorkflowNavigation activeStep={activeWorkflowStep} onNavigate={navigateToSection} />

      <main className="mx-auto max-w-[1480px] px-4 py-5 sm:px-7 sm:py-7 lg:px-8">
        {feedback && (
          <p role="status" aria-live="polite" className="mb-4 text-[13px] text-[#15803D]">
            {feedback}
          </p>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(310px,0.85fr)] lg:gap-7">
          <div className="min-w-0 space-y-5 lg:space-y-6">
            <section id="campaign" aria-labelledby="campaign-heading" className="scroll-mt-32">
              <SectionHeading
                id="campaign-heading"
                eyebrow="01 / SETUP"
                title="Campaign"
                description="Name this check and shape the messages before reviewing your leads."
              />
              <div className="mt-4 grid gap-4 border-y border-[#E2E8F0] py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <div className="min-w-0">
                  <label htmlFor="campaign-name" className="mb-1.5 block text-[13px] font-medium text-slate-600">
                    Campaign name
                  </label>
                  <input
                    id="campaign-name"
                    value={campaignNameDraft}
                    maxLength={100}
                    onChange={(event) => setCampaignNameDraft(event.target.value)}
                    onBlur={commitCampaignName}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.currentTarget.blur()
                      if (event.key === 'Escape') {
                        setCampaignNameDraft(campaign.name)
                        event.currentTarget.blur()
                      }
                    }}
                    required
                    className="min-h-10 w-full border-b border-[#E2E8F0] bg-transparent py-1 text-[15px] leading-relaxed font-medium text-slate-900 outline-none focus:border-[#14532D] sm:max-w-[420px]"
                  />
                </div>
                <span className="w-fit rounded-sm border border-[#E2E8F0] px-2 py-1 font-mono text-xs font-medium uppercase tracking-wider text-slate-600">
                  {campaign.isDemo ? 'Demo data' : 'Local draft'}
                </span>
              </div>
            </section>

            <section aria-labelledby="template-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SectionHeading
                  id="template-heading"
                  eyebrow="MESSAGE CONTENT"
                  title="Message steps"
                  description="Review the text and personalization fields that will be used."
                />
                <button
                  type="button"
                  onClick={onAddTemplate}
                  className="inline-flex min-h-9 items-center gap-1 rounded px-2 text-[13px] font-medium text-[#14532D] hover:bg-[#ECFDF5] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                >
                  <CirclePlus size={14} aria-hidden="true" />
                  Add step
                </button>
              </div>

              <div className="mt-3 border border-[#E2E8F0] bg-white">
                <div className="flex min-h-10 items-center justify-between border-b border-[#E2E8F0] bg-[#F1F5F9] px-2.5">
                  <div className="flex min-w-0 gap-1 overflow-x-auto" role="tablist" aria-label="Message steps">
                    {campaign.templates.map((template, index) => (
                      <button
                        key={template.id}
                        type="button"
                        role="tab"
                        aria-selected={index === activeTemplateIndex}
                        aria-label={`${template.label}${stepWarnings[index] ? ', has warnings' : ''}`}
                        title={stepWarnings[index] ? `${template.label} has warnings` : template.label}
                        onClick={() => onTemplateSelect(index)}
                        className={`min-h-10 shrink-0 border-b-2 px-2.5 text-[13px] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#14532D] ${
                          index === activeTemplateIndex
                            ? 'border-[#14532D] font-semibold text-[#14532D]'
                            : 'border-transparent text-[#475569] hover:text-[#475569]'
                        }`}
                      >
                        {template.label}
                        {stepWarnings[index] && (
                          <span
                            aria-hidden="true"
                            className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#B45309] align-middle"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                  {campaign.templates.length > 1 && activeTemplate && (
                    <button
                      type="button"
                      onClick={() => onRemoveTemplate(activeTemplate.id)}
                      aria-label={`Remove ${activeTemplate.label}`}
                      className="rounded p-1.5 text-[#94A3B8] hover:bg-[#FEF2F2] hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {activeTemplate ? (
                  <div className="p-3 sm:p-4">
                    <label htmlFor="message-template" className="sr-only">
                      {activeTemplate.label} message template
                    </label>
                    <textarea
                      ref={templateTextareaRef}
                      id="message-template"
                      value={activeTemplate.body}
                      onChange={(event) => onTemplateChange(activeTemplate.id, event.target.value)}
                      placeholder="Write the message you plan to send. Personalize it with {{first_name}} or another CSV column."
                      rows={5}
                      className="min-h-[150px] w-full resize-y rounded-none border-0 bg-transparent p-0 text-[15px] leading-relaxed text-slate-900 outline-none placeholder:text-slate-500 focus:ring-0"
                    />
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2">
                      <span className="font-mono text-[13px] tabular-nums text-slate-600">
                        {activeTemplate.body.length} characters
                      </span>
                    </div>
                    {campaign.headers.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Insert a CSV field">
                        {campaign.headers.map((header, index) => (
                          <button
                            key={`${header}-${index}`}
                            type="button"
                            onClick={() => insertTemplateVariable(header)}
                            title={`Insert {{${header}}} at the cursor`}
                            className="min-h-8 rounded border border-[#E2E8F0] bg-[#F1F5F9] px-2.5 py-1 font-mono text-[13px] text-[#14532D] hover:border-[#BBF7D0] hover:bg-[#ECFDF5] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                          >
                            + {'{{'}{header}{'}}'}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-[13px] text-slate-600">
                        Upload a CSV to add clickable personalization fields.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="px-4 py-5 text-[13px] text-slate-600">Add a message step to continue.</p>
                )}
              </div>
            </section>

            <section id="lead-list" aria-labelledby="lead-list-heading" className="scroll-mt-32">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">02 / PROSPECTS</p>
                  <h2 id="lead-list-heading" className="mt-1 text-lg font-semibold tracking-[-0.02em] text-slate-900">
                    Lead list <span className="ml-1 font-mono text-xs font-normal text-slate-600">{summary.total}</span>
                  </h2>
                  <p className="mt-1 text-[13px] text-slate-600">
                    {campaign.isDemo ? 'Example records, not real prospects.' : `${summary.included} included · ${summary.excluded} excluded`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="/sample-prospects.csv"
                    download="campaignguard-sample-prospects.csv"
                    className="text-[13px] font-medium text-slate-700 underline decoration-[#E2E8F0] underline-offset-2 hover:text-[#14532D] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                  >
                    Download sample CSV
                  </a>
                  <button
                    type="button"
                    onClick={onExportReadyLeads}
                    disabled={summary.ready === 0}
                    title="Only leads with no validation errors or warnings are included. Excluded leads are omitted."
                    className="inline-flex min-h-9 items-center gap-1.5 rounded border border-[#E2E8F0] bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download size={13} aria-hidden="true" />
                    {summary.ready === 0 ? 'No ready leads' : `Download ready leads (${summary.ready})`}
                  </button>
                  <button
                    type="button"
                    onClick={onExportReviewReport}
                    disabled={summary.total === 0}
                    title="Includes every lead, including excluded leads, with current validation status and issue details."
                    className="inline-flex min-h-9 items-center gap-1.5 rounded border border-[#E2E8F0] bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#14532D] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download size={13} aria-hidden="true" />
                    Download review report ({summary.total})
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleFileChange}
                    aria-label="Choose a CSV lead list"
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={importing}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded border border-[#E2E8F0] bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#14532D] disabled:cursor-wait disabled:opacity-60"
                  >
                    {importing ? (
                      <LoaderCircle size={13} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <FileUp size={13} aria-hidden="true" />
                    )}
                    {importing ? 'Reading CSV' : summary.total ? 'Replace CSV' : 'Upload CSV'}
                  </button>
                </div>
              </div>

              {importError && (
                <div role="alert" className="mt-3 border-l-2 border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5">
                  <p className="text-[13px] font-semibold text-[#B91C1C]">CSV could not be imported</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#B91C1C]">{importError}</p>
                </div>
              )}
              {exportError && (
                <p role="alert" className="mt-3 border-l-2 border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#B91C1C]">
                  {exportError}
                </p>
              )}

              <div className="mt-3 border border-[#E2E8F0] bg-white">
                <LeadTable
                  campaignId={campaign.id}
                  leads={campaign.leads}
                  results={results}
                  selectedLeadId={selectedLeadId}
                  onSelectLead={handleSelectLead}
                  onSetLeadsExcluded={onSetLeadsExcluded}
                />
              </div>
            </section>
          </div>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-[116px] lg:self-start">
            <section aria-label="Validation summary" className="border-y border-[#E2E8F0] bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3 sm:px-5">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Validation summary</h2>
                  <p className="mt-0.5 text-[13px] text-slate-600">
                    {summary.total === 0
                      ? 'Import a lead list to see validation results.'
                      : 'Based on current message steps and lead fields'}
                  </p>
                </div>
                {campaign.lastCheckedAt && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D]">
                    <Check size={12} aria-hidden="true" />
                    Checked
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 divide-x divide-[#E2E8F0]">
                <SummaryCount value={summary.included} label="Included" />
                <SummaryCount value={summary.ready} label="Ready" tone="success" />
                <SummaryCount value={summary.errors} label="Need attention" tone="error" />
                <SummaryCount value={summary.warnings} label="Warnings" tone="warning" />
              </div>
              {summary.excluded > 0 && (
                <p className="border-t border-[#E2E8F0] px-4 py-2 text-[13px] text-slate-600 sm:px-5">
                  {summary.excluded} excluded
                </p>
              )}
            </section>

            <div className="border border-[#E2E8F0] bg-white">
              <ReviewPanel
                lead={selectedLead}
                result={selectedResult}
                activeStep={activeTemplateIndex}
                templates={templates}
                headers={campaign.headers}
                fieldMappings={campaign.fieldMappings || {}}
                summary={summary}
                canQuickFixDuplicateMessages={canQuickFixDuplicateMessages}
                onSelectStep={onTemplateSelect}
                onFixDuplicateMessage={onFixDuplicateMessage}
                onUpdateField={onUpdateLeadField}
                onMapTemplateField={onMapTemplateField}
                onToggleExcluded={onToggleLeadExcluded}
              />
            </div>

          </aside>
        </div>
      </main>

      {newCampaignOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/30 px-4 py-5"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setNewCampaignOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-campaign-title"
            className="w-full max-w-[400px] border border-[#E2E8F0] bg-white p-5 shadow-[0_12px_48px_rgba(32,37,34,0.16)] sm:p-6"
          >
            <h2 id="new-campaign-title" className="text-lg font-semibold text-slate-900">Start a new draft</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-600">Your current draft will remain unchanged.</p>
            <form onSubmit={handleCreateCampaign} className="mt-4">
              <label htmlFor="new-campaign-name" className="text-[13px] font-medium text-slate-600">
                Campaign name
              </label>
              <input
                id="new-campaign-name"
                autoFocus
                maxLength={100}
                required
                value={newCampaignName}
                onChange={(event) => setNewCampaignName(event.target.value)}
                placeholder="e.g. Product team outreach"
                className="mt-1.5 min-h-11 w-full border border-[#E2E8F0] px-2.5 text-[15px] leading-relaxed text-slate-900 outline-none focus:border-[#166534] focus:ring-2 focus:ring-[#ECFDF5]"
              />
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewCampaignOpen(false)}
                  className="min-h-10 px-3 text-sm font-medium text-slate-700 hover:bg-[#F1F5F9]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newCampaignName.trim()}
                  className="min-h-10 bg-[#14532D] px-3 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-50"
                >
                  Create draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteCampaignOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/30 px-4 py-5"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDeleteCampaignOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-campaign-title"
            aria-describedby="delete-campaign-description"
            className="w-full max-w-[400px] border border-[#E2E8F0] bg-white p-5 shadow-[0_12px_48px_rgba(32,37,34,0.16)] sm:p-6"
            onKeyDown={(event) => {
              if (event.key === 'Escape') setDeleteCampaignOpen(false)
            }}
          >
            <h2 id="delete-campaign-title" className="text-lg font-semibold text-slate-900">
              Delete campaign draft?
            </h2>
            <p id="delete-campaign-description" className="mt-2 text-[13px] leading-relaxed text-slate-600">
              <strong>{campaign.name}</strong> and its local lead list will be removed from this device. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setDeleteCampaignOpen(false)}
                className="min-h-10 border border-[#E2E8F0] px-3 text-sm font-medium text-slate-700 hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#14532D]"
              >
                Keep campaign
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextName = onDeleteCampaign(campaign.id)
                  if (nextName) setCampaignNameDraft(nextName)
                  setDeleteCampaignOpen(false)
                }}
                disabled={campaigns.length <= 1}
                className="min-h-10 bg-[#B91C1C] px-3 text-sm font-semibold text-white hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete draft
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingImport && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#0F172A]/35 px-4 py-5"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onCancelCsvImport()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="csv-preview-title"
            aria-describedby="csv-preview-description"
            className="my-auto w-full max-w-[680px] border border-[#E2E8F0] bg-white shadow-[0_12px_48px_rgba(32,37,34,0.16)]"
            onKeyDown={(event) => {
              if (event.key === 'Escape') onCancelCsvImport()
            }}
          >
            <div className="border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">CSV IMPORT</p>
              <h2 id="csv-preview-title" className="mt-1 text-lg font-semibold text-slate-900">
                Review lead list
              </h2>
              <p id="csv-preview-description" className="mt-1 break-all text-[13px] text-slate-600">
                {pendingImport.fileName} · {pendingImport.leads.length} leads · {pendingImport.headers.length} columns
              </p>
            </div>

            <div className="px-4 py-4 sm:px-5">
              <p className="border-l-2 border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[13px] leading-relaxed text-[#B45309]">
                This will replace the lead list for <strong>{importTargetCampaign?.name || 'this campaign'}</strong>.
                The current list and its field mappings will stay as they are until you confirm.
              </p>

              <div className="mt-4 max-h-[280px] overflow-auto border border-[#E2E8F0]">
                <table className="min-w-full border-collapse text-left text-[13px]">
                  <thead className="sticky top-0 bg-[#F1F5F9] text-xs font-semibold text-slate-500">
                    <tr>
                      {pendingImport.headers.map((header) => (
                        <th
                          key={header}
                          scope="col"
                          title={header}
                          className="max-w-[200px] border-b border-[#E2E8F0] px-3 py-2 font-semibold"
                        >
                          <span className="block truncate">{header}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {pendingImport.leads.slice(0, 5).map((lead) => (
                      <tr key={lead.id} className="text-[#475569]">
                        {pendingImport.headers.map((header) => {
                          const value = lead.fields[header] || ''
                          return (
                            <td
                              key={header}
                              title={value}
                              className="max-w-[200px] px-3 py-2"
                            >
                              <span className="block truncate">{value || '—'}</span>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[13px] text-slate-600">
                Showing {Math.min(5, pendingImport.leads.length)} of {pendingImport.leads.length} leads.
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3 sm:px-5">
              <button
                type="button"
                autoFocus
                onClick={onCancelCsvImport}
                className="min-h-10 border border-[#E2E8F0] px-3 text-sm font-medium text-slate-700 hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#14532D]"
              >
                Cancel import
              </button>
              <button
                type="button"
                onClick={onConfirmCsvImport}
                className="min-h-10 bg-[#14532D] px-3 text-sm font-semibold text-white hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
              >
                {importTargetCampaign?.leads.length ? 'Replace lead list' : 'Import lead list'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function getCampaignDisplayName(name) {
  return typeof name === 'string' && name.trim() ? name.trim() : 'Untitled campaign'
}

function CampaignStatus({ summary, checked }) {
  let status = 'Draft'
  if (summary.total > 0 && summary.errors > 0) {
    status = 'Needs review'
  } else if (summary.total > 0 && summary.warnings > 0) {
    status = 'Warnings'
  } else if (summary.included > 0 && !checked) {
    status = 'Ready to check'
  } else if (checked && summary.total > 0) {
    status = 'Checked'
  }

  const style = status === 'Needs review'
    ? 'bg-[#FEF2F2] text-[#B91C1C]'
    : status === 'Warnings'
      ? 'bg-[#FFFBEB] text-[#B45309]'
    : status === 'Checked'
      ? 'bg-[#F0FDF4] text-[#15803D]'
      : 'bg-[#F1F5F9] text-[#475569]'

  return (
    <span className={`shrink-0 rounded-sm px-2 py-1 text-xs font-medium ${style}`}>
      {status}
    </span>
  )
}

function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{eyebrow}</p>
      <h2 id={id} className="mt-1 text-lg font-semibold tracking-[-0.02em] text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{description}</p>}
    </div>
  )
}

function SummaryCount({ value, label, tone }) {
  const valueStyle = tone === 'error'
    ? 'text-[#B91C1C]'
    : tone === 'warning'
      ? 'text-[#B45309]'
      : tone === 'success'
        ? 'text-[#15803D]'
      : 'text-[#0F172A]'

  return (
    <div className="px-2 py-3 text-center">
      <p className={`font-mono text-[17px] font-medium tabular-nums ${valueStyle}`}>{value}</p>
      <p className="mt-0.5 text-xs leading-5 text-slate-600">{label}</p>
    </div>
  )
}

export default CampaignInspector
