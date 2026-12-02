const VARIABLE_PATTERN = /{{\s*([^{}]*?)\s*}}/g
const VALID_VARIABLE_NAME = /^[a-zA-Z0-9_. -]+$/

export function normalizeFieldName(value) {
  return String(value).trim().toLowerCase().replace(/[\s-]+/g, '_')
}

export function findFieldKey(fields, variableName) {
  const expected = normalizeFieldName(variableName)
  return Object.keys(fields).find((key) => normalizeFieldName(key) === expected)
}

export function getLeadName(lead) {
  const fields = lead?.fields || {}
  const fullNameKey = findFieldKey(fields, 'full_name') || findFieldKey(fields, 'name')
  if (fullNameKey && String(fields[fullNameKey]).trim()) return String(fields[fullNameKey]).trim()

  const firstNameKey = findFieldKey(fields, 'first_name')
  const lastNameKey = findFieldKey(fields, 'last_name')
  const name = [fields[firstNameKey], fields[lastNameKey]]
    .filter((value) => String(value || '').trim())
    .join(' ')

  return name || 'Unnamed prospect'
}

export function getLeadCompany(lead) {
  const companyKey = findFieldKey(lead?.fields || {}, 'company_name')
  return companyKey ? String(lead.fields[companyKey] || '').trim() : ''
}

export function getLeadEmail(lead) {
  const emailKey = findFieldKey(lead?.fields || {}, 'email')
  return emailKey ? String(lead.fields[emailKey] || '').trim() : 'Email not provided'
}

export function extractTemplateVariables(template) {
  const variables = []
  const seen = new Set()
  const matches = String(template || '').matchAll(VARIABLE_PATTERN)

  for (const match of matches) {
    const name = match[1].trim()
    const normalized = normalizeFieldName(name)
    if (name && !seen.has(normalized)) {
      seen.add(normalized)
      variables.push(name)
    }
  }

  return variables
}

export function renderTemplate(template, fields, fieldMappings = {}) {
  return String(template || '').replace(VARIABLE_PATTERN, (_match, rawName) => {
    const variableName = rawName.trim()
    if (!VALID_VARIABLE_NAME.test(variableName)) return `[invalid variable]`

    const mappedFieldName = fieldMappings[normalizeFieldName(variableName)] || variableName
    const fieldKey = findFieldKey(fields, mappedFieldName)
    if (!fieldKey) return `[${variableName} unavailable]`

    const value = String(fields[fieldKey] || '').trim()
    return value || `[${variableName} missing]`
  })
}

function hasMalformedVariable(template) {
  const withoutValidVariables = String(template || '').replace(VARIABLE_PATTERN, '')
  return withoutValidVariables.includes('{{') || withoutValidVariables.includes('}}')
}

function validateStep(template, lead, headers, fieldMappings) {
  const body = String(template?.body || '')
  const fields = lead.fields || {}
  const issues = []

  if (!body.trim()) {
    issues.push({
      severity: 'error',
      type: 'EMPTY_TEMPLATE',
      message: `${template?.label || 'Message step'} is empty.`,
    })
  }

  if (hasMalformedVariable(body)) {
    issues.push({
      severity: 'error',
      type: 'MALFORMED_VARIABLE',
      message: `${template?.label || 'Message step'} has a malformed variable. Use double curly braces, like {{first_name}}.`,
    })
  }

  for (const variableName of extractTemplateVariables(body)) {
    if (!VALID_VARIABLE_NAME.test(variableName)) {
      issues.push({
        severity: 'error',
        type: 'INVALID_VARIABLE',
        field: variableName,
        message: `"${variableName}" is not a valid field name.`,
      })
      continue
    }

    const mappedFieldName = fieldMappings[normalizeFieldName(variableName)] || variableName
    const headerKey = findFieldKey(Object.fromEntries(headers.map((header) => [header, true])), mappedFieldName)
    const fieldKey = findFieldKey(fields, mappedFieldName)

    if (!headerKey) {
      issues.push({
        severity: 'error',
        type: 'UNKNOWN_VARIABLE',
        field: variableName,
        message: `"${variableName}" is used in the template but is not a column in the lead list.`,
      })
    } else if (!fieldKey || !String(fields[fieldKey] || '').trim()) {
      issues.push({
        severity: 'error',
        type: 'MISSING_FIELD',
        field: fieldKey || headerKey || mappedFieldName,
        message: `${formatFieldName(variableName)} is empty.`,
      })
    }
  }

  return {
    templateId: template?.id,
    label: template?.label || 'Message step',
    message: renderTemplate(body, fields, fieldMappings),
    issues,
  }
}

function formatFieldName(value) {
  return normalizeFieldName(value).replace(/_/g, ' ')
}

function addDuplicateWarnings(results, templates) {
  for (const template of templates) {
    const groups = new Map()

    for (const result of results) {
      if (result.excluded) continue
      const step = result.steps.find((item) => item.templateId === template.id)
      if (!step || step.issues.some((issue) => issue.severity === 'error')) continue

      const normalizedMessage = step.message.replace(/\s+/g, ' ').trim().toLowerCase()
      if (!normalizedMessage) continue

      const group = groups.get(normalizedMessage) || []
      group.push(step)
      groups.set(normalizedMessage, group)
    }

    for (const matchingSteps of groups.values()) {
      if (matchingSteps.length < 2) continue
      for (const step of matchingSteps) {
        step.issues.push({
          severity: 'warning',
          type: 'DUPLICATE_MESSAGE',
          message: `This ${template.label.toLowerCase()} renders exactly like another included lead's message.`,
        })
      }
    }
  }
}

function addDuplicateEmailWarnings(results, leads) {
  const leadById = new Map(leads.map((lead) => [lead.id, lead]))
  const groups = new Map()

  for (const result of results) {
    if (result.excluded) continue
    const lead = leadById.get(result.leadId)
    if (!lead) continue
    const emailKey = findFieldKey(lead.fields || {}, 'email')
    const email = emailKey ? String(lead.fields[emailKey] || '').trim().toLowerCase() : ''
    if (!email) continue

    const group = groups.get(email) || []
    group.push({ lead, result, emailKey })
    groups.set(email, group)
  }

  for (const group of groups.values()) {
    if (group.length < 2) continue
    for (const entry of group) {
      const otherNames = group
        .filter((other) => other.lead.id !== entry.lead.id)
        .map(({ lead }) => {
          const company = getLeadCompany(lead)
          return company ? `${getLeadName(lead)} (${company})` : getLeadName(lead)
        })
      entry.result.steps[0]?.issues.push({
        severity: 'warning',
        type: 'DUPLICATE_EMAIL',
        field: entry.emailKey,
        message: `This email address is also used by ${otherNames.join(', ')}.`,
      })
    }
  }
}

export function validateCampaign(campaign) {
  const leads = campaign?.leads || []
  const templates = campaign?.templates || []
  const headers = campaign?.headers || []
  const fieldMappings = campaign?.fieldMappings || {}

  const results = leads.map((lead) => {
    const steps = templates.map((template) => validateStep(template, lead, headers, fieldMappings))
    const emailKey = findFieldKey(lead.fields || {}, 'email')
    const email = emailKey ? String(lead.fields[emailKey] || '').trim() : ''
    const hasEmailColumn = Boolean(findFieldKey(Object.fromEntries(headers.map((header) => [header, true])), 'email'))

    if (hasEmailColumn && !email) {
      steps[0]?.issues.push({
        severity: 'warning',
        type: 'MISSING_EMAIL',
        field: emailKey || 'email',
        message: 'Email is empty.',
      })
    } else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      steps[0]?.issues.push({
        severity: 'warning',
        type: 'INVALID_EMAIL',
        field: emailKey,
        message: 'Email format looks invalid.',
      })
    }

    return {
      leadId: lead.id,
      excluded: Boolean(lead.excluded),
      steps,
    }
  })

  addDuplicateWarnings(results, templates)
  addDuplicateEmailWarnings(results, leads)

  const includedResults = results.filter((result) => !result.excluded)
  const errors = includedResults.filter((result) =>
    result.steps.some((step) => step.issues.some((issue) => issue.severity === 'error')),
  )
  const warnings = includedResults.filter(
    (result) =>
      !errors.includes(result) &&
      result.steps.some((step) => step.issues.some((issue) => issue.severity === 'warning')),
  )

  return {
    results,
    summary: {
      total: leads.length,
      included: includedResults.length,
      excluded: results.length - includedResults.length,
      errors: errors.length,
      warnings: warnings.length,
      ready: includedResults.length - errors.length - warnings.length,
    },
  }
}
