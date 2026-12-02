import Papa from 'papaparse'
import { findFieldKey, normalizeFieldName } from './campaignValidation.js'

export function createReadyLeadsCsv(campaign, results) {
  const resultByLeadId = new Map(results.map((result) => [result.leadId, result]))
  const readyLeads = campaign.leads.filter((lead) => {
    if (lead.excluded) return false
    const result = resultByLeadId.get(lead.id)
    return Boolean(result && result.steps.every((step) => step.issues.length === 0))
  })

  const headers = getCampaignHeaders(campaign)
  const data = readyLeads.map((lead) => getLeadRow(lead, headers))

  return {
    count: readyLeads.length,
    csv: Papa.unparse({ fields: headers, data }),
  }
}

export function createReviewReportCsv(campaign, results) {
  const resultByLeadId = new Map(results.map((result) => [result.leadId, result]))
  const headers = getCampaignHeaders(campaign)
  const statusHeader = getAvailableHeader(headers, 'campaignguard_status')
  const issuesHeader = getAvailableHeader([...headers, statusHeader], 'campaignguard_issues')
  const reportHeaders = [...headers, statusHeader, issuesHeader]
  const data = campaign.leads.map((lead) => {
    const result = resultByLeadId.get(lead.id)
    const status = getLeadStatus(lead, result)
    const issues = lead.excluded
      ? 'Excluded from validation.'
      : result
        ? result.steps.flatMap((step) => step.issues.map((issue) => `${step.label}: ${issue.message}`)).join(' | ')
        : ''
    return [...getLeadRow(lead, headers), status, issues]
  })

  return {
    count: campaign.leads.length,
    csv: Papa.unparse({ fields: reportHeaders, data }),
  }
}

function getCampaignHeaders(campaign) {
  const headers = []
  const seenHeaders = new Set()
  for (const header of campaign.headers) {
    const normalized = normalizeFieldName(header)
    if (normalized && !seenHeaders.has(normalized)) {
      headers.push(header)
      seenHeaders.add(normalized)
    }
  }
  for (const lead of campaign.leads) {
    for (const field of Object.keys(lead.fields || {})) {
      const normalized = normalizeFieldName(field)
      if (normalized && !seenHeaders.has(normalized)) {
        headers.push(field)
        seenHeaders.add(normalized)
      }
    }
  }
  return headers
}

function getLeadRow(lead, headers) {
  return headers.map((header) => {
    const fieldKey = findFieldKey(lead.fields || {}, header)
    return fieldKey ? lead.fields[fieldKey] : ''
  })
}

function getLeadStatus(lead, result) {
  if (lead.excluded) return 'Excluded'
  if (!result) return 'Not checked'
  if (result.steps.some((step) => step.issues.some((issue) => issue.severity === 'error'))) {
    return 'Needs attention'
  }
  if (result.steps.some((step) => step.issues.some((issue) => issue.severity === 'warning'))) {
    return 'Review warning'
  }
  return 'Ready'
}

function getAvailableHeader(headers, base) {
  const seenHeaders = new Set(headers.map(normalizeFieldName))
  let candidate = base
  let suffix = 2
  while (seenHeaders.has(normalizeFieldName(candidate))) {
    candidate = `${base}_${suffix}`
    suffix += 1
  }
  return candidate
}
