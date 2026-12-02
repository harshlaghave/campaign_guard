import { useEffect, useMemo, useState } from 'react'
import CampaignInspector from './pages/CampaignInspector'
import { createInitialWorkspace } from './data/demoCampaign'
import { normalizeFieldName, validateCampaign } from './utils/campaignValidation'
import { createReadyLeadsCsv, createReviewReportCsv } from './utils/exportReadyLeads'
import { parseLeadsCsv } from './utils/parseLeadsCsv'

function App() {
  const [workspace, setWorkspace] = useState(createInitialWorkspace)
  const [workspaceReady, setWorkspaceReady] = useState(false)
  const [saveStatus, setSaveStatus] = useState('Loading draft')
  const [storageError, setStorageError] = useState('')
  const [selectedLeadId, setSelectedLeadId] = useState(null)
  const [activeTemplateIndex, setActiveTemplateIndex] = useState(0)
  const [importError, setImportError] = useState('')
  const [importing, setImporting] = useState(false)
  const [pendingImport, setPendingImport] = useState(null)
  const [exportError, setExportError] = useState('')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    try {
      const savedWorkspace = window.localStorage.getItem('campaignguard:workspace')
      if (savedWorkspace) {
        const parsedWorkspace = JSON.parse(savedWorkspace)
        if (!isWorkspace(parsedWorkspace)) {
          throw new Error('The saved draft has an unexpected format.')
        }
        setWorkspace(parsedWorkspace)
        setSaveStatus('Saved on this device')
      } else {
        setSaveStatus('Demo draft')
      }
    } catch (error) {
      setStorageError(`Local draft could not be restored: ${error.message}`)
      setSaveStatus('Local save unavailable')
    } finally {
      setWorkspaceReady(true)
    }
  }, [])

  useEffect(() => {
    if (!workspaceReady || storageError) return

    try {
      window.localStorage.setItem('campaignguard:workspace', JSON.stringify(workspace))
      setSaveStatus('Saved on this device')
    } catch (error) {
      setStorageError(`Changes could not be saved on this device: ${error.message}`)
      setSaveStatus('Local save unavailable')
    }
  }, [workspace, workspaceReady, storageError])

  const campaign = workspace.campaigns.find((item) => item.id === workspace.activeCampaignId)
  const validation = useMemo(() => validateCampaign(campaign), [campaign])
  const selectedLead = campaign.leads.find((lead) => lead.id === selectedLeadId) || campaign.leads[0] || null
  const selectedResult = validation.results.find((result) => result.leadId === selectedLead?.id) || null

  function updateActiveCampaign(update) {
    setWorkspace((current) => ({
      ...current,
      campaigns: current.campaigns.map((item) =>
        item.id === current.activeCampaignId ? update(item) : item,
      ),
    }))
  }

  function createCampaign(name) {
    const id = `campaign-${Date.now()}`
    const newCampaign = {
      id,
      name,
      isDemo: false,
      headers: [],
      templates: [{ id: `${id}-step-1`, label: 'Step 1', body: '' }],
      leads: [],
      fieldMappings: {},
      lastCheckedAt: null,
    }

    setWorkspace((current) => ({
      activeCampaignId: id,
      campaigns: [...current.campaigns, newCampaign],
    }))
    setSelectedLeadId(null)
    setActiveTemplateIndex(0)
    setImportError('')
    setPendingImport(null)
    setFeedback('Blank campaign created. Add a message and import your lead list.')
  }

  function updateTemplate(templateId, body) {
    updateActiveCampaign((current) => ({
      ...current,
      lastCheckedAt: null,
      templates: current.templates.map((template) =>
        template.id === templateId ? { ...template, body } : template,
      ),
    }))
    setFeedback('')
  }

  function updateCampaignName(name) {
    setFeedback('')
    updateActiveCampaign((current) => ({ ...current, name, lastCheckedAt: null }))
  }

  function selectCampaign(campaignId) {
    setWorkspace((current) => ({ ...current, activeCampaignId: campaignId }))
    setSelectedLeadId(null)
    setActiveTemplateIndex(0)
    setImportError('')
    setPendingImport(null)
    setFeedback('')
  }

  function addTemplate() {
    updateActiveCampaign((current) => {
      const index = current.templates.length
      return {
        ...current,
        lastCheckedAt: null,
        templates: [
          ...current.templates,
          { id: `${current.id}-step-${index + 1}-${Date.now()}`, label: `Step ${index + 1}`, body: '' },
        ],
      }
    })
    setActiveTemplateIndex(campaign.templates.length)
  }

  function removeTemplate(templateId) {
    const remaining = campaign.templates
      .filter((template) => template.id !== templateId)
      .map((template, index) => ({ ...template, label: `Step ${index + 1}` }))
    updateActiveCampaign((current) => ({
      ...current,
      lastCheckedAt: null,
      templates: remaining,
    }))
    setActiveTemplateIndex(Math.max(0, Math.min(activeTemplateIndex, remaining.length - 1)))
  }

  async function importCsv(file) {
    const targetCampaign = campaign
    setImporting(true)
    setImportError('')
    setFeedback('')
    setPendingImport(null)

    try {
      const imported = await parseLeadsCsv(file)
      setPendingImport({
        ...imported,
        campaignId: targetCampaign.id,
        fileName: file.name,
      })
    } catch (error) {
      setImportError(error.message)
    } finally {
      setImporting(false)
    }
  }

  function confirmCsvImport() {
    if (!pendingImport) return

    const imported = pendingImport
    setWorkspace((current) => ({
      ...current,
      activeCampaignId: imported.campaignId,
      campaigns: current.campaigns.map((item) =>
        item.id === imported.campaignId
          ? {
              ...item,
              headers: imported.headers,
              leads: imported.leads,
              fieldMappings: retainFieldMappings(item.fieldMappings, imported.headers),
              isDemo: false,
              lastCheckedAt: null,
            }
          : item,
      ),
    }))
    setSelectedLeadId(imported.leads[0]?.id || null)
    setImportError('')
    setPendingImport(null)
    setFeedback(`${imported.leads.length} leads imported from ${imported.fileName}.`)
  }

  function cancelCsvImport() {
    if (!pendingImport) return
    setPendingImport(null)
    setFeedback(`Import of ${pendingImport.fileName} cancelled. The current lead list was not changed.`)
  }

  function updateLeadField(leadId, field, value) {
    updateActiveCampaign((current) => ({
      ...current,
      headers: current.headers.some((header) => header.toLowerCase() === field.toLowerCase())
        ? current.headers
        : [...current.headers, field],
      lastCheckedAt: null,
      leads: current.leads.map((lead) =>
        lead.id === leadId
          ? { ...lead, fields: { ...lead.fields, [field]: value } }
          : lead,
      ),
    }))
    setFeedback('Correction saved. Validation results have been updated.')
  }

  function updateTemplateFieldMapping(variableName, header) {
    updateActiveCampaign((current) => {
      const fieldMappings = { ...(current.fieldMappings || {}) }
      const key = normalizeFieldName(variableName)
      if (header) fieldMappings[key] = header
      else delete fieldMappings[key]
      return { ...current, fieldMappings, lastCheckedAt: null }
    })
    setFeedback('Template field mapping saved. Validation results have been updated.')
  }

  function toggleLeadExcluded(leadId) {
    updateActiveCampaign((current) => ({
      ...current,
      lastCheckedAt: null,
      leads: current.leads.map((lead) =>
        lead.id === leadId ? { ...lead, excluded: !lead.excluded } : lead,
      ),
    }))
  }

  function runChecks() {
    if (campaign.leads.length === 0) {
      setFeedback('Import a lead list before running checks.')
      return
    }

    updateActiveCampaign((current) => ({
      ...current,
      lastCheckedAt: new Date().toISOString(),
    }))
    setFeedback('Checks updated using the current templates and lead data.')
  }

  function downloadCsv(csv, filename, successMessage) {
    let downloadUrl
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
      downloadUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = filename
      link.hidden = true
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
      setExportError('')
      setFeedback(successMessage)
      return true
    } catch (error) {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl)
      setExportError(`CSV export failed: ${error.message}`)
      return false
    }
  }

  function getCampaignFilename(suffix) {
    const campaignSlug = campaign.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'campaign'
    return `${campaignSlug}-${suffix}.csv`
  }

  function exportReadyLeads() {
    const { csv, count } = createReadyLeadsCsv(campaign, validation.results)
    if (count === 0) return
    downloadCsv(
      csv,
      getCampaignFilename('ready-leads'),
      `${count} ready leads downloaded. Leads with issues and excluded leads were left out.`,
    )
  }

  function exportReviewReport() {
    const { csv, count } = createReviewReportCsv(campaign, validation.results)
    if (count === 0) return
    downloadCsv(
      csv,
      getCampaignFilename('review-report'),
      `Review report downloaded with ${count} leads and their current status and issues.`,
    )
  }

  return (
    <CampaignInspector
      campaign={campaign}
      campaigns={workspace.campaigns}
      summary={validation.summary}
      results={validation.results}
      selectedLead={selectedLead}
      selectedResult={selectedResult}
      selectedLeadId={selectedLead?.id || null}
      activeTemplateIndex={activeTemplateIndex}
      saveStatus={saveStatus}
      storageError={storageError}
      importError={importError}
      importing={importing}
      pendingImport={pendingImport}
      exportError={exportError}
      feedback={feedback}
      onCampaignNameChange={updateCampaignName}
      onCampaignSelect={selectCampaign}
      onTemplateSelect={setActiveTemplateIndex}
      onTemplateChange={updateTemplate}
      onAddTemplate={addTemplate}
      onRemoveTemplate={removeTemplate}
      onImportCsv={importCsv}
      onConfirmCsvImport={confirmCsvImport}
      onCancelCsvImport={cancelCsvImport}
      onExportReadyLeads={exportReadyLeads}
      onExportReviewReport={exportReviewReport}
      onSelectLead={setSelectedLeadId}
      onUpdateLeadField={updateLeadField}
      onMapTemplateField={updateTemplateFieldMapping}
      onToggleLeadExcluded={toggleLeadExcluded}
      onRunChecks={runChecks}
      onCreateCampaign={createCampaign}
    />
  )
}

function retainFieldMappings(fieldMappings, headers) {
  const availableHeaders = new Set(headers.map(normalizeFieldName))
  return Object.fromEntries(
    Object.entries(fieldMappings || {}).filter(([, header]) =>
      availableHeaders.has(normalizeFieldName(header)),
    ),
  )
}

function isWorkspace(value) {
  return Boolean(
    value &&
      Array.isArray(value.campaigns) &&
      value.campaigns.length > 0 &&
      value.campaigns.some((campaign) => campaign.id === value.activeCampaignId) &&
      value.campaigns.every(
        (campaign) =>
          campaign &&
          typeof campaign.id === 'string' &&
          typeof campaign.name === 'string' &&
          Array.isArray(campaign.headers) &&
          Array.isArray(campaign.templates) &&
          Array.isArray(campaign.leads),
      ),
  )
}

export default App
