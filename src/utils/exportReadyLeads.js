import Papa from 'papaparse'
import { findFieldKey, normalizeFieldName } from './campaignValidation.js'

export function createReadyLeadsCsv(campaign, results) {
  const resultByLeadId = new Map(results.map((result) => [result.leadId, result]))
  const readyLeads = campaign.leads.filter((lead) => {
    if (lead.excluded) return false
    const result = resultByLeadId.get(lead.id)
    return Boolean(result && result.steps.every((step) => step.issues.length === 0))
  })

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

  const data = readyLeads.map((lead) =>
    headers.map((header) => {
      const fieldKey = findFieldKey(lead.fields || {}, header)
      return fieldKey ? lead.fields[fieldKey] : ''
    }),
  )

  return {
    count: readyLeads.length,
    csv: Papa.unparse({ fields: headers, data }),
  }
}
