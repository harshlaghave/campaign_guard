import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, CirclePlus, Download, FileUp, LoaderCircle, Play, Trash2 } from 'lucide-react'
import BrandLogo from '../components/BrandLogo'
import LeadTable from '../components/LeadTable'
import ReviewPanel from '../components/ReviewPanel'
import WorkflowNavigation from '../components/WorkflowNavigation'

function CampaignInspector({
  campaign,
  campaigns,
  summary,
  results,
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
  onUpdateLeadField,
  onMapTemplateField,
  onToggleLeadExcluded,
  onRunChecks,
  onCreateCampaign,
}) {
  const [activeWorkflowStep, setActiveWorkflowStep] = useState('campaign')
  const [newCampaignOpen, setNewCampaignOpen] = useState(false)
  const [newCampaignName, setNewCampaignName] = useState('')
  const fileInputRef = useRef(null)
  const activeTemplate = campaign.templates[activeTemplateIndex]
  const importTargetCampaign = pendingImport
    ? campaigns.find((item) => item.id === pendingImport.campaignId)
    : null

  useEffect(() => {
    setActiveWorkflowStep('campaign')
  }, [campaign.id])

  function navigateToSection(sectionId) {
    setActiveWorkflowStep(sectionId)
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handleCreateCampaign(event) {
    event.preventDefault()
    const name = newCampaignName.trim()
    if (!name) return
    onCreateCampaign(name)
    setNewCampaignName('')
    setNewCampaignOpen(false)
    setActiveWorkflowStep('campaign')
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
    <div className="min-h-screen bg-[#f7f7f5] text-[#202522]">
      <header className="sticky top-0 z-30 border-b border-[#e5e8e4] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-4 py-3 sm:px-7 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <BrandLogo compact />
            <span aria-hidden="true" className="hidden h-8 border-l border-[#e5e8e4] sm:block" />
            <label className="flex min-w-0 items-center gap-1">
              <span className="sr-only">Current campaign</span>
              <select
                value={campaign.id}
                onChange={(event) => onCampaignSelect(event.target.value)}
                aria-label="Current campaign"
                className="max-w-[160px] appearance-none truncate bg-transparent py-1 text-[12px] font-medium text-[#313b34] outline-none focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#3D6854] sm:max-w-[240px]"
              >
                {campaigns.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name || 'Untitled campaign'}
                  </option>
                ))}
              </select>
              <ChevronDown size={12} aria-hidden="true" className="pointer-events-none shrink-0 text-[#879089]" />
              <CampaignStatus summary={summary} checked={Boolean(campaign.lastCheckedAt)} />
            </label>
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <p
              aria-live="polite"
              className={`mr-auto max-w-[150px] truncate text-[10px] sm:mr-1 sm:max-w-none ${
                storageError ? 'text-[#a25341]' : 'text-[#778079]'
              }`}
            >
              {storageError ? 'Local save unavailable' : saveStatus}
            </p>
            <button
              type="button"
              onClick={() => setNewCampaignOpen(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded border border-[#dfe4df] px-2.5 text-[11px] font-medium text-[#4f5c53] transition hover:bg-[#f7f8f6] focus-visible:outline-2 focus-visible:outline-[#3D6854] sm:px-3 sm:text-[12px]"
            >
              <CirclePlus size={14} aria-hidden="true" />
              <span>New draft</span>
            </button>
            <button
              type="button"
              onClick={handleRunChecks}
              className="inline-flex min-h-9 items-center gap-1.5 rounded bg-[#3D6854] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#315743] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D6854] sm:px-3.5 sm:text-[12px]"
            >
              <Play size={13} aria-hidden="true" />
              <span className="hidden min-[360px]:inline">Run checks</span>
              <span className="min-[360px]:hidden">Run</span>
            </button>
          </div>
        </div>
        {storageError && (
          <p role="alert" className="mx-auto max-w-[1480px] px-4 pb-2 text-[11px] text-[#a25341] sm:px-7 lg:px-8">
            {storageError}
          </p>
        )}
      </header>

      <WorkflowNavigation activeStep={activeWorkflowStep} onNavigate={navigateToSection} />

      <main className="mx-auto max-w-[1480px] px-4 py-5 sm:px-7 sm:py-7 lg:px-8">
        {feedback && (
          <p role="status" aria-live="polite" className="mb-4 text-[11px] text-[#4c755a]">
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
              <div className="mt-4 grid gap-3 border-y border-[#e5e8e4] py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <div className="min-w-0">
                  <label htmlFor="campaign-name" className="mb-1.5 block text-[10px] font-medium text-[#737c75]">
                    Campaign name
                  </label>
                  <input
                    id="campaign-name"
                    value={campaign.name}
                    maxLength={100}
                    onChange={(event) => onCampaignNameChange(event.target.value)}
                    className="min-h-9 w-full border-b border-[#dfe4df] bg-transparent py-1 text-[13px] font-medium text-[#27332b] outline-none focus:border-[#3D6854] sm:max-w-[420px]"
                  />
                </div>
                <span className="w-fit rounded-sm border border-[#e0e5df] px-1.5 py-1 font-mono text-[9px] uppercase tracking-[0.07em] text-[#78817a]">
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
                  className="inline-flex min-h-8 items-center gap-1 rounded px-2 text-[11px] font-medium text-[#3d6854] hover:bg-[#edf2ed] focus-visible:outline-2 focus-visible:outline-[#3D6854]"
                >
                  <CirclePlus size={14} aria-hidden="true" />
                  Add step
                </button>
              </div>

              <div className="mt-3 border border-[#e3e7e2] bg-white">
                <div className="flex min-h-10 items-center justify-between border-b border-[#e6e9e5] bg-[#fbfcfa] px-2.5">
                  <div className="flex min-w-0 gap-1 overflow-x-auto" role="tablist" aria-label="Message steps">
                    {campaign.templates.map((template, index) => (
                      <button
                        key={template.id}
                        type="button"
                        role="tab"
                        aria-selected={index === activeTemplateIndex}
                        onClick={() => onTemplateSelect(index)}
                        className={`min-h-9 shrink-0 border-b-2 px-2 text-[11px] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3D6854] ${
                          index === activeTemplateIndex
                            ? 'border-[#3D6854] font-semibold text-[#355b43]'
                            : 'border-transparent text-[#727b74] hover:text-[#36473d]'
                        }`}
                      >
                        {template.label}
                      </button>
                    ))}
                  </div>
                  {campaign.templates.length > 1 && activeTemplate && (
                    <button
                      type="button"
                      onClick={() => onRemoveTemplate(activeTemplate.id)}
                      aria-label={`Remove ${activeTemplate.label}`}
                      className="rounded p-1.5 text-[#8b938d] hover:bg-[#f5efed] hover:text-[#9b5144] focus-visible:outline-2 focus-visible:outline-[#3D6854]"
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
                      id="message-template"
                      value={activeTemplate.body}
                      onChange={(event) => onTemplateChange(activeTemplate.id, event.target.value)}
                      placeholder="Write the message you plan to send. Personalize it with {{first_name}} or another CSV column."
                      rows={5}
                      className="min-h-[132px] w-full resize-y rounded-none border-0 bg-transparent p-0 text-[12px] leading-[1.7] text-[#303c34] outline-none placeholder:text-[#9aa19b] focus:ring-0"
                    />
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#edf0ec] pt-2">
                      <p className="text-[10px] text-[#838b85]">
                        Use a CSV column like <code className="font-mono text-[#536b5a">{'{{first_name}}'}</code>
                      </p>
                      <span className="font-mono text-[10px] tabular-nums text-[#858d87]">
                        {activeTemplate.body.length} characters
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="px-4 py-5 text-[12px] text-[#7b857e]">Add a message step to continue.</p>
                )}
              </div>
            </section>

            <section id="lead-list" aria-labelledby="lead-list-heading" className="scroll-mt-32">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e5e8e4] pb-3">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#838a84]">02 / PROSPECTS</p>
                  <h2 id="lead-list-heading" className="mt-1 text-[14px] font-semibold tracking-[-0.02em] text-[#27332b]">
                    Lead list <span className="ml-1 font-mono text-[11px] font-normal text-[#737c75]">{summary.total}</span>
                  </h2>
                  <p className="mt-1 text-[11px] text-[#7a847d]">
                    {campaign.isDemo ? 'Example records, not real prospects.' : `${summary.included} included · ${summary.excluded} excluded`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="/sample-prospects.csv"
                    download="campaignguard-sample-prospects.csv"
                    className="text-[10px] font-medium text-[#64736a] underline decoration-[#c6cec7] underline-offset-2 hover:text-[#355b43] focus-visible:outline-2 focus-visible:outline-[#3D6854]"
                  >
                    Download sample CSV
                  </a>
                  <button
                    type="button"
                    onClick={onExportReadyLeads}
                    disabled={summary.ready === 0}
                    title="Only leads with no validation errors or warnings are included. Excluded leads are omitted."
                    className="inline-flex min-h-8 items-center gap-1.5 rounded border border-[#dce3db] bg-white px-2.5 text-[10px] font-medium text-[#45564b] hover:bg-[#f6f8f5] focus-visible:outline-2 focus-visible:outline-[#3D6854] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download size={13} aria-hidden="true" />
                    {summary.ready === 0 ? 'No ready leads' : `Download ready leads (${summary.ready})`}
                  </button>
                  <button
                    type="button"
                    onClick={onExportReviewReport}
                    disabled={summary.total === 0}
                    title="Includes every lead, including excluded leads, with current validation status and issue details."
                    className="inline-flex min-h-8 items-center gap-1.5 rounded border border-[#dce3db] bg-white px-2.5 text-[10px] font-medium text-[#45564b] hover:bg-[#f6f8f5] focus-visible:outline-2 focus-visible:outline-[#3D6854] disabled:cursor-not-allowed disabled:opacity-50"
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
                    className="inline-flex min-h-8 items-center gap-1.5 rounded border border-[#dce3db] bg-white px-2.5 text-[10px] font-medium text-[#45564b] hover:bg-[#f6f8f5] focus-visible:outline-2 focus-visible:outline-[#3D6854] disabled:cursor-wait disabled:opacity-60"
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
                <div role="alert" className="mt-3 border-l-2 border-[#b45f50] bg-[#fbf6f4] px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-[#984d40]">CSV could not be imported</p>
                  <p className="mt-1 text-[11px] leading-[1.5] text-[#704d46]">{importError}</p>
                </div>
              )}
              {exportError && (
                <p role="alert" className="mt-3 border-l-2 border-[#b45f50] bg-[#fbf6f4] px-3 py-2.5 text-[11px] text-[#704d46]">
                  {exportError}
                </p>
              )}

              <div className="mt-3 border border-[#e3e7e2] bg-white">
                <LeadTable
                  leads={campaign.leads}
                  results={results}
                  selectedLeadId={selectedLeadId}
                  onSelectLead={handleSelectLead}
                />
              </div>
            </section>
          </div>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-[116px] lg:self-start">
            <section aria-label="Validation summary" className="border-y border-[#e1e6e0] bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-[#e7eae6] px-4 py-3 sm:px-5">
                <div>
                  <h2 className="text-[12px] font-semibold text-[#303b33]">Validation summary</h2>
                  <p className="mt-0.5 text-[10px] text-[#818a83]">
                    {summary.total === 0
                      ? 'Import a lead list to see validation results.'
                      : 'Based on current message steps and lead fields'}
                  </p>
                </div>
                {campaign.lastCheckedAt && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#4b7154]">
                    <Check size={12} aria-hidden="true" />
                    Checked
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 divide-x divide-[#e8ebe7]">
                <SummaryCount value={summary.included} label="Included" />
                <SummaryCount value={summary.errors} label="Need attention" tone="error" />
                <SummaryCount value={summary.warnings} label="Warnings" tone="warning" />
              </div>
              {(summary.ready > 0 || summary.excluded > 0) && (
                <p className="border-t border-[#edf0ec] px-4 py-2 text-[10px] text-[#78827a] sm:px-5">
                  {summary.ready} ready{summary.excluded > 0 ? ` · ${summary.excluded} excluded` : ''}
                </p>
              )}
            </section>

            <div className="border border-[#e3e7e2] bg-white">
              <ReviewPanel
                lead={selectedLead}
                result={selectedResult}
                activeStep={activeTemplateIndex}
                headers={campaign.headers}
                fieldMappings={campaign.fieldMappings || {}}
                summary={summary}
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#202522]/30 px-4 py-5"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setNewCampaignOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-campaign-title"
            className="w-full max-w-[400px] border border-[#e3e7e2] bg-white p-5 shadow-[0_12px_48px_rgba(32,37,34,0.16)] sm:p-6"
          >
            <h2 id="new-campaign-title" className="text-[15px] font-semibold text-[#27332b]">Start a new draft</h2>
            <p className="mt-1 text-[11px] leading-5 text-[#78827a]">Your current draft will remain unchanged.</p>
            <form onSubmit={handleCreateCampaign} className="mt-4">
              <label htmlFor="new-campaign-name" className="text-[11px] font-medium text-[#4e5b52]">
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
                className="mt-1.5 min-h-10 w-full border border-[#dfe4df] px-2.5 text-[12px] outline-none focus:border-[#6f987b] focus:ring-2 focus:ring-[#e8f0e8]"
              />
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewCampaignOpen(false)}
                  className="min-h-9 px-3 text-[11px] font-medium text-[#69756d] hover:bg-[#f3f5f2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newCampaignName.trim()}
                  className="min-h-9 bg-[#3D6854] px-3 text-[11px] font-semibold text-white hover:bg-[#315743] disabled:opacity-50"
                >
                  Create draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {pendingImport && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#202522]/35 px-4 py-5"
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
            className="my-auto w-full max-w-[680px] border border-[#e3e7e2] bg-white shadow-[0_12px_48px_rgba(32,37,34,0.16)]"
            onKeyDown={(event) => {
              if (event.key === 'Escape') onCancelCsvImport()
            }}
          >
            <div className="border-b border-[#e5e8e4] px-4 py-4 sm:px-5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#7b857e]">CSV IMPORT</p>
              <h2 id="csv-preview-title" className="mt-1 text-[15px] font-semibold text-[#27332b]">
                Review lead list
              </h2>
              <p id="csv-preview-description" className="mt-1 break-all text-[11px] text-[#778079]">
                {pendingImport.fileName} · {pendingImport.leads.length} leads · {pendingImport.headers.length} columns
              </p>
            </div>

            <div className="px-4 py-4 sm:px-5">
              <p className="border-l-2 border-[#b99a61] bg-[#faf8f2] px-3 py-2 text-[11px] leading-[1.6] text-[#635b49]">
                This will replace the lead list for <strong>{importTargetCampaign?.name || 'this campaign'}</strong>.
                The current list and its field mappings will stay as they are until you confirm.
              </p>

              <div className="mt-4 max-h-[280px] overflow-auto border border-[#e5e8e4]">
                <table className="min-w-full border-collapse text-left text-[10px]">
                  <thead className="sticky top-0 bg-[#f7f8f6] text-[#5e6961]">
                    <tr>
                      {pendingImport.headers.map((header) => (
                        <th
                          key={header}
                          scope="col"
                          title={header}
                          className="max-w-[200px] border-b border-[#e5e8e4] px-3 py-2 font-semibold"
                        >
                          <span className="block truncate">{header}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf0ec]">
                    {pendingImport.leads.slice(0, 5).map((lead) => (
                      <tr key={lead.id} className="text-[#455148]">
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
              <p className="mt-2 text-[10px] text-[#818a83]">
                Showing {Math.min(5, pendingImport.leads.length)} of {pendingImport.leads.length} leads.
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-[#e5e8e4] bg-[#fbfcfa] px-4 py-3 sm:px-5">
              <button
                type="button"
                autoFocus
                onClick={onCancelCsvImport}
                className="min-h-9 border border-[#dfe4df] px-3 text-[11px] font-medium text-[#59655d] hover:bg-[#f3f5f2] focus-visible:outline-2 focus-visible:outline-[#3D6854]"
              >
                Cancel import
              </button>
              <button
                type="button"
                onClick={onConfirmCsvImport}
                className="min-h-9 bg-[#3D6854] px-3 text-[11px] font-semibold text-white hover:bg-[#315743] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D6854]"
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
    ? 'bg-[#fbf1ee] text-[#9b5144]'
    : status === 'Warnings'
      ? 'bg-[#f9f4e9] text-[#896a3d]'
    : status === 'Checked'
      ? 'bg-[#eff5ee] text-[#4b7154]'
      : 'bg-[#f1f3f0] text-[#737c75]'

  return (
    <span className={`shrink-0 rounded-sm px-1.5 py-0.5 text-[9px] font-medium ${style}`}>
      {status}
    </span>
  )
}

function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div>
      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#838a84]">{eyebrow}</p>
      <h2 id={id} className="mt-1 text-[14px] font-semibold tracking-[-0.02em] text-[#27332b]">{title}</h2>
      {description && <p className="mt-1 text-[11px] leading-5 text-[#7a847d]">{description}</p>}
    </div>
  )
}

function SummaryCount({ value, label, tone }) {
  const valueStyle = tone === 'error'
    ? 'text-[#a25341]'
    : tone === 'warning'
      ? 'text-[#92703f]'
      : 'text-[#33473a]'

  return (
    <div className="px-2 py-3 text-center">
      <p className={`font-mono text-[17px] font-medium tabular-nums ${valueStyle}`}>{value}</p>
      <p className="mt-0.5 text-[9px] leading-4 text-[#7b847d]">{label}</p>
    </div>
  )
}

export default CampaignInspector
