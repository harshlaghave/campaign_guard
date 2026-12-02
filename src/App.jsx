import { useEffect, useMemo, useRef, useState } from 'react'
import CampaignInspector from './pages/CampaignInspector'
import { createInitialWorkspace } from './data/demoCampaign'
import {
  extractTemplateVariables,
  findFieldKey,
  normalizeFieldName,
  validateCampaign,
} from './utils/campaignValidation'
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
  const autoCheckTimers = useRef(new Map())

  useEffect(() => {
    try {
      const savedWorkspace = window.localStorage.getItem('campaignguard:workspace')
      if (savedWorkspace) {
        const parsedWorkspace = JSON.parse(savedWorkspace)
        const cleanedWorkspace = removeEmptyCampaignEntries(parsedWorkspace)
        if (!isWorkspace(cleanedWorkspace)) {
          throw new Error('The saved draft has an unexpected format.')
        }
        setWorkspace({
          ...cleanedWorkspace,
          campaigns: cleanedWorkspace.campaigns.map((item) => ({
            ...item,
            name: item.name.trim() || 'Untitled campaign',
          })),
        })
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

  useEffect(
    () => () => {
      for (const timer of autoCheckTimers.current.values()) {
        window.clearTimeout(timer)
      }
    },
    [],
  )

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

  useEffect(() => {
    if (!workspaceReady || selectedLeadId) return
    const firstLead = campaign.leads[0]
    if (!firstLead) return
    setSelectedLeadId(firstLead.id)
    const firstResult = validation.results.find((result) => result.leadId === firstLead.id)
    const warningStep = getFirstWarningStep(firstResult)
    if (warningStep >= 0) setActiveTemplateIndex(warningStep)
  }, [workspaceReady, campaign.id])

  function updateActiveCampaign(update) {
    setWorkspace((current) => ({
      ...current,
      campaigns: current.campaigns.map((item) =>
        item.id === current.activeCampaignId ? update(item) : item,
      ),
    }))
  }

  function createCampaign(name) {
    const campaignName = name.trim()
    if (!campaignName) return
    const id = `campaign-${Date.now()}`
    const newCampaign = {
      id,
      name: campaignName,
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
    scheduleAutoChecks(campaign.id)
  }

  function updateCampaignName(name) {
    const campaignName = name.trim()
    if (!campaignName) return
    setFeedback('')
    updateActiveCampaign((current) => ({ ...current, name: campaignName, lastCheckedAt: null }))
  }

  function selectCampaign(campaignId) {
    const selectedCampaign = workspace.campaigns.find((item) => item.id === campaignId)
    if (!selectedCampaign) return
    const firstLead = selectedCampaign.leads[0]
    const firstResult = validateCampaign(selectedCampaign).results.find(
      (result) => result.leadId === firstLead?.id,
    )
    const warningStep = getFirstWarningStep(firstResult)
    setWorkspace((current) => ({ ...current, activeCampaignId: campaignId }))
    setSelectedLeadId(firstLead?.id || null)
    setActiveTemplateIndex(warningStep >= 0 ? warningStep : 0)
    setImportError('')
    setPendingImport(null)
    setFeedback('')
  }

  function duplicateCampaign() {
    const id = `campaign-${crypto.randomUUID()}`
    const name = getUniqueCampaignName(`${campaign.name} copy`, workspace.campaigns)
    const duplicate = {
      ...campaign,
      id,
      name,
      headers: [...campaign.headers],
      fieldMappings: { ...(campaign.fieldMappings || {}) },
      templates: campaign.templates.map((template, index) => ({
        ...template,
        id: `${id}-step-${index + 1}`,
      })),
      leads: campaign.leads.map((lead, index) => ({
        ...lead,
        id: `${id}-lead-${index + 1}`,
        fields: { ...lead.fields },
      })),
      lastCheckedAt: null,
    }
    const warningStep = getFirstWarningStep(validateCampaign(duplicate).results[0])

    setWorkspace((current) => ({
      activeCampaignId: id,
      campaigns: [...current.campaigns, duplicate],
    }))
    setSelectedLeadId(duplicate.leads[0]?.id || null)
    setActiveTemplateIndex(warningStep >= 0 ? warningStep : 0)
    setFeedback(`Created ${name} with a copy of this campaign's data.`)
    return name
  }

  function deleteCampaign(campaignId) {
    if (workspace.campaigns.length <= 1) return
    const nextCampaign = workspace.campaigns.find((item) => item.id !== campaignId)
    if (!workspace.campaigns.some((item) => item.id === campaignId)) return

    setWorkspace((current) => {
      const campaigns = current.campaigns.filter((item) => item.id !== campaignId)
      return {
        campaigns,
        activeCampaignId:
          current.activeCampaignId === campaignId ? campaigns[0].id : current.activeCampaignId,
      }
    })

    if (campaign.id === campaignId) {
      setSelectedLeadId(nextCampaign?.leads[0]?.id || null)
      const nextResult = nextCampaign ? validateCampaign(nextCampaign).results[0] : null
      const warningStep = getFirstWarningStep(nextResult)
      setActiveTemplateIndex(warningStep >= 0 ? warningStep : 0)
    }
    setFeedback('Campaign draft deleted from this device.')
    return campaign.id === campaignId ? nextCampaign?.name : undefined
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
    const targetCampaign = workspace.campaigns.find((item) => item.id === imported.campaignId)
    if (!targetCampaign) {
      setPendingImport(null)
      setImportError('The target campaign no longer exists. Select a campaign and try importing again.')
      return
    }
    const importedCampaign = {
      ...targetCampaign,
      headers: imported.headers,
      leads: imported.leads,
      fieldMappings: retainFieldMappings(targetCampaign.fieldMappings, imported.headers),
    }
    const firstResult = validateCampaign(importedCampaign).results[0]
    const warningStep = getFirstWarningStep(firstResult)

    setWorkspace((current) => ({
      ...current,
      activeCampaignId: imported.campaignId,
      campaigns: current.campaigns.map((item) =>
        item.id === imported.campaignId
          ? {
              ...item,
              headers: imported.headers,
              leads: imported.leads,
              fieldMappings: importedCampaign.fieldMappings,
              isDemo: false,
              lastCheckedAt: null,
            }
          : item,
      ),
    }))
    setSelectedLeadId(imported.leads[0]?.id || null)
    setActiveTemplateIndex(warningStep >= 0 ? warningStep : 0)
    setImportError('')
    setPendingImport(null)
    setFeedback(`${imported.leads.length} leads imported from ${imported.fileName}.`)
    scheduleAutoChecks(imported.campaignId)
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

  function setLeadsExcluded(leadIds, excluded) {
    const selectedIds = new Set(leadIds)
    updateActiveCampaign((current) => ({
      ...current,
      lastCheckedAt: null,
      leads: current.leads.map((lead) =>
        selectedIds.has(lead.id) ? { ...lead, excluded } : lead,
      ),
    }))
    const count = leadIds.length
    setFeedback(`${count} selected lead${count === 1 ? '' : 's'} ${excluded ? 'excluded' : 'included'}.`)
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

    const timer = autoCheckTimers.current.get(campaign.id)
    if (timer) {
      window.clearTimeout(timer)
      autoCheckTimers.current.delete(campaign.id)
    }
    updateActiveCampaign((current) => ({
      ...current,
      lastCheckedAt: new Date().toISOString(),
    }))
    setFeedback('Checks updated using the current templates and lead data.')
  }

  function scheduleAutoChecks(campaignId) {
    const existingTimer = autoCheckTimers.current.get(campaignId)
    if (existingTimer) window.clearTimeout(existingTimer)

    const timer = window.setTimeout(() => {
      autoCheckTimers.current.delete(campaignId)
      setWorkspace((current) => ({
        ...current,
        campaigns: current.campaigns.map((item) =>
          item.id === campaignId && item.leads.length > 0
            ? { ...item, lastCheckedAt: new Date().toISOString() }
            : item,
        ),
      }))
    }, 500)
    autoCheckTimers.current.set(campaignId, timer)
  }

  function selectLead(leadId) {
    setSelectedLeadId(leadId)
    const result = validation.results.find((item) => item.leadId === leadId)
    const warningStep = getFirstWarningStep(result)
    if (warningStep >= 0) setActiveTemplateIndex(warningStep)
  }

  function insertFirstNameVariable(templateId) {
    const templateIndex = campaign.templates.findIndex((item) => item.id === templateId)
    const template = campaign.templates[templateIndex]
    if (
      !template ||
      extractTemplateVariables(template.body).some(
        (variable) => normalizeFieldName(variable) === 'first_name',
      )
    ) return

    updateActiveCampaign((current) => ({
      ...current,
      lastCheckedAt: null,
      templates: current.templates.map((item) =>
        item.id === templateId
          ? {
              ...item,
              body: `${item.body.trimEnd()}${item.body.trim() ? ' ' : ''}{{first_name}}`,
            }
          : item,
      ),
    }))
    setActiveTemplateIndex(templateIndex)
    setFeedback(`Inserted {{first_name}} into ${template.label}.`)
    scheduleAutoChecks(campaign.id)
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

  const canQuickFixDuplicateMessages = canSafelyUseFirstName(campaign)

  return (
    <CampaignInspector
      campaign={campaign}
      campaigns={workspace.campaigns}
      summary={validation.summary}
      results={validation.results}
      templates={campaign.templates}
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
      onDuplicateCampaign={duplicateCampaign}
      onDeleteCampaign={deleteCampaign}
      onTemplateSelect={setActiveTemplateIndex}
      onTemplateChange={updateTemplate}
      onAddTemplate={addTemplate}
      onRemoveTemplate={removeTemplate}
      onImportCsv={importCsv}
      onConfirmCsvImport={confirmCsvImport}
      onCancelCsvImport={cancelCsvImport}
      onExportReadyLeads={exportReadyLeads}
      onExportReviewReport={exportReviewReport}
      onSelectLead={selectLead}
      onSetLeadsExcluded={setLeadsExcluded}
      onUpdateLeadField={updateLeadField}
      onMapTemplateField={updateTemplateFieldMapping}
      canQuickFixDuplicateMessages={canQuickFixDuplicateMessages}
      onFixDuplicateMessage={insertFirstNameVariable}
      onToggleLeadExcluded={toggleLeadExcluded}
      onRunChecks={runChecks}
      onCreateCampaign={createCampaign}
    />
  )
}

function getFirstWarningStep(result) {
  return result?.steps.findIndex((step) =>
    step.issues.some((issue) => issue.severity === 'warning'),
  ) ?? -1
}

function getUniqueCampaignName(baseName, campaigns) {
  const existingNames = new Set(campaigns.map((item) => item.name.trim().toLowerCase()))
  let name = baseName
  let suffix = 2
  while (existingNames.has(name.toLowerCase())) {
    name = `${baseName} ${suffix}`
    suffix += 1
  }
  return name
}

function canSafelyUseFirstName(campaign) {
  const includedLeads = campaign.leads.filter((lead) => !lead.excluded)
  if (includedLeads.length < 2) return false

  const firstNameSource = campaign.fieldMappings?.first_name || 'first_name'
  const availableHeaders = Object.fromEntries(campaign.headers.map((header) => [header, true]))
  if (!findFieldKey(availableHeaders, firstNameSource)) return false

  const values = includedLeads.map((lead) => {
    const key = findFieldKey(lead.fields || {}, firstNameSource)
    return key ? String(lead.fields[key] || '').trim().toLowerCase() : ''
  })
  return values.every(Boolean) && new Set(values).size === values.length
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
      value.campaigns.some((campaign) => campaign?.id === value.activeCampaignId) &&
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

function removeEmptyCampaignEntries(workspace) {
  if (!workspace || !Array.isArray(workspace.campaigns)) return workspace

  const campaigns = workspace.campaigns.filter(
    (campaign) => typeof campaign !== 'string' || campaign.trim() !== '',
  )
  const activeCampaign = campaigns.find(
    (campaign) => campaign && typeof campaign === 'object' && campaign.id === workspace.activeCampaignId,
  )
  const fallbackCampaign = campaigns.find(
    (campaign) => campaign && typeof campaign === 'object' && typeof campaign.id === 'string',
  )

  return {
    ...workspace,
    campaigns,
    activeCampaignId: activeCampaign?.id ?? fallbackCampaign?.id ?? workspace.activeCampaignId,
  }
}

export default App
