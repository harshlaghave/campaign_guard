import assert from 'node:assert/strict'
import test from 'node:test'
import Papa from 'papaparse'
import { demoCampaign } from '../data/demoCampaign.js'
import { validateCampaign } from './campaignValidation.js'
import { createReadyLeadsCsv, createReviewReportCsv } from './exportReadyLeads.js'

function createCampaign() {
  return structuredClone(demoCampaign)
}

test('reports an empty required value and renders a visible missing-field marker', () => {
  const campaign = createCampaign()
  const validation = validateCampaign(campaign)
  const priya = validation.results.find((result) => result.leadId === 'demo-lead-2')
  const firstStep = priya.steps[0]

  assert.equal(validation.summary.errors, 1)
  assert.equal(firstStep.issues[0].type, 'MISSING_FIELD')
  assert.match(firstStep.issues[0].message, /company name is empty/i)
  assert.match(firstStep.message, /\[company_name missing\]/)
})

test('updates the lead status after a company correction', () => {
  const campaign = createCampaign()
  const priya = campaign.leads.find((lead) => lead.id === 'demo-lead-2')
  priya.fields.company_name = 'Meridian Systems'

  const validation = validateCampaign(campaign)

  assert.equal(validation.summary.errors, 0)
  assert.equal(validation.summary.ready, 5)
  assert.match(
    validation.results.find((result) => result.leadId === priya.id).steps[0].message,
    /Meridian Systems/,
  )
})

test('resolves any missing template field and invalid email after correction', () => {
  const campaign = createCampaign()
  campaign.templates[0].body = 'Hi {{first_name}}, I saw your focus on {{focus_area}}.'
  const lead = campaign.leads[0]
  lead.fields.focus_area = ''
  lead.fields.email = 'not-an-email'

  const initialResult = validateCampaign(campaign).results.find((result) => result.leadId === lead.id)
  assert.ok(initialResult.steps[0].issues.some((issue) => issue.type === 'MISSING_FIELD' && issue.field === 'focus_area'))
  assert.ok(initialResult.steps[0].issues.some((issue) => issue.type === 'INVALID_EMAIL' && issue.field === 'email'))

  lead.fields.focus_area = 'developer productivity'
  lead.fields.email = 'aarav.updated@example.com'
  const correctedValidation = validateCampaign(campaign)
  const correctedResult = correctedValidation.results.find((result) => result.leadId === lead.id)

  assert.equal(correctedValidation.summary.errors, 1)
  assert.equal(correctedResult.steps[0].issues.length, 0)
  assert.match(correctedResult.steps[0].message, /developer productivity/)
})

test('excludes a lead from counts without removing the imported record', () => {
  const campaign = createCampaign()
  const priya = campaign.leads.find((lead) => lead.id === 'demo-lead-2')
  priya.excluded = true

  const validation = validateCampaign(campaign)

  assert.equal(validation.summary.total, 5)
  assert.equal(validation.summary.included, 4)
  assert.equal(validation.summary.excluded, 1)
  assert.equal(validation.summary.errors, 0)
  assert.ok(campaign.leads.includes(priya))
})

test('flags duplicate emails without case sensitivity and ignores excluded leads', () => {
  const campaign = createCampaign()
  campaign.leads[2].fields.email = '  AARAV.MENON@EXAMPLE.COM '

  const duplicatedValidation = validateCampaign(campaign)
  const aarav = duplicatedValidation.results.find((result) => result.leadId === 'demo-lead-1')
  const leila = duplicatedValidation.results.find((result) => result.leadId === 'demo-lead-3')
  const aaravWarning = aarav.steps[0].issues.find((issue) => issue.type === 'DUPLICATE_EMAIL')

  assert.equal(duplicatedValidation.summary.warnings, 2)
  assert.match(aaravWarning.message, /Leila Haddad \(Northstar Bio\)/)
  assert.ok(leila.steps[0].issues.some((issue) => issue.type === 'DUPLICATE_EMAIL'))

  campaign.leads[2].excluded = true
  const excludedValidation = validateCampaign(campaign)
  const remainingAarav = excludedValidation.results.find((result) => result.leadId === 'demo-lead-1')

  assert.equal(excludedValidation.summary.warnings, 0)
  assert.ok(!remainingAarav.steps[0].issues.some((issue) => issue.type === 'DUPLICATE_EMAIL'))
})

test('flags unknown and malformed template variables', () => {
  const unknownCampaign = createCampaign()
  unknownCampaign.templates[0].body = 'Hello {{first_name}}, from {{territory}}.'
  const unknownResult = validateCampaign(unknownCampaign).results[0]
  assert.ok(unknownResult.steps[0].issues.some((issue) => issue.type === 'UNKNOWN_VARIABLE'))

  const malformedCampaign = createCampaign()
  malformedCampaign.templates[0].body = 'Hello {{first_name}.'
  const malformedResult = validateCampaign(malformedCampaign).results[0]
  assert.ok(malformedResult.steps[0].issues.some((issue) => issue.type === 'MALFORMED_VARIABLE'))
})

test('matches CSV columns case-insensitively and ignores unused columns', () => {
  const campaign = createCampaign()
  campaign.headers = ['FIRST NAME', 'Company Name', 'Unused Column']
  campaign.templates = [{ id: 'step-1', label: 'Step 1', body: 'Hello {{company_name}}.' }]
  campaign.leads = [
    {
      id: 'lead-case-check',
      fields: { 'FIRST NAME': 'Noor', 'Company Name': 'Juniper Works', 'Unused Column': 'extra' },
      excluded: false,
    },
  ]

  const validation = validateCampaign(campaign)

  assert.equal(validation.summary.ready, 1)
  assert.equal(validation.summary.errors, 0)
  assert.equal(validation.results[0].steps[0].message, 'Hello Juniper Works.')
})

test('maps template variables to CSV columns and reports missing mapped values', () => {
  const campaign = createCampaign()
  campaign.headers = ['first_name', 'Company']
  campaign.templates = [{ id: 'step-1', label: 'Step 1', body: 'Hello {{first_name}} at {{company_name}}.' }]
  campaign.leads = [
    { id: 'mapped-lead', fields: { first_name: 'Noor', Company: 'Juniper Works' }, excluded: false },
  ]

  const beforeMapping = validateCampaign(campaign)
  assert.ok(beforeMapping.results[0].steps[0].issues.some((issue) => issue.type === 'UNKNOWN_VARIABLE'))

  campaign.fieldMappings = { company_name: 'Company' }
  const mappedValidation = validateCampaign(campaign)
  assert.equal(mappedValidation.summary.errors, 0)
  assert.equal(mappedValidation.results[0].steps[0].message, 'Hello Noor at Juniper Works.')

  campaign.leads[0].fields.Company = ''
  const emptyMappedValue = validateCampaign(campaign).results[0].steps[0].issues[0]
  assert.equal(emptyMappedValue.type, 'MISSING_FIELD')
  assert.equal(emptyMappedValue.field, 'Company')
})

test('flags empty steps, invalid email, and exact duplicate messages', () => {
  const campaign = createCampaign()
  campaign.templates[0].body = ''
  campaign.templates[1].body = 'Hello {{first_name}}.'
  campaign.leads[0].fields.first_name = 'Sam'
  campaign.leads[0].fields.email = 'not-an-email@example'
  campaign.leads[1].fields.first_name = 'Sam'
  campaign.leads[1].fields.company_name = 'Different company'
  campaign.leads[1].fields.email = ''

  const validation = validateCampaign(campaign)
  const firstResult = validation.results[0]
  const secondResult = validation.results[1]

  assert.ok(firstResult.steps[0].issues.some((issue) => issue.type === 'EMPTY_TEMPLATE'))
  assert.ok(firstResult.steps[0].issues.some((issue) => issue.type === 'INVALID_EMAIL'))
  assert.ok(secondResult.steps[0].issues.some((issue) => issue.type === 'MISSING_EMAIL'))
  assert.ok(!secondResult.steps[0].issues.some((issue) => issue.type === 'DUPLICATE_EMAIL'))
  assert.ok(firstResult.steps[1].issues.some((issue) => issue.type === 'DUPLICATE_MESSAGE'))
  assert.ok(secondResult.steps[1].issues.some((issue) => issue.type === 'DUPLICATE_MESSAGE'))
})

test('exports corrected ready leads and omits excluded or unresolved records', () => {
  const campaign = createCampaign()
  campaign.leads[1].fields.company_name = 'Meridian, Systems'
  campaign.leads[2].fields.email = 'not-an-email'
  campaign.leads[3].excluded = true

  const validation = validateCampaign(campaign)
  const exported = createReadyLeadsCsv(campaign, validation.results)

  assert.equal(exported.count, 3)
  assert.match(exported.csv, /"Meridian, Systems"/)
  assert.ok(exported.csv.includes('priya.sharma@example.com'))
  assert.ok(!exported.csv.includes('leila.haddad@example.com'))
  assert.ok(!exported.csv.includes('nikhil.rao@example.com'))
})

test('returns no export rows when there are no ready leads', () => {
  const campaign = createCampaign()
  campaign.leads.forEach((lead) => {
    lead.excluded = true
  })

  const validation = validateCampaign(campaign)
  const exported = createReadyLeadsCsv(campaign, validation.results)

  assert.equal(exported.count, 0)
  assert.equal(exported.csv.split(/\r?\n/).filter(Boolean).length, 1)
})

test('reports every lead with its current status and issue details', () => {
  const campaign = createCampaign()
  campaign.headers.push('campaignguard_status')
  campaign.leads[0].fields.campaignguard_status = 'source value'
  campaign.leads[2].fields.email = 'not-an-email'
  campaign.leads[3].excluded = true

  const validation = validateCampaign(campaign)
  const report = createReviewReportCsv(campaign, validation.results)
  const rows = Papa.parse(report.csv, { header: true, skipEmptyLines: true }).data

  assert.equal(report.count, campaign.leads.length)
  assert.equal(rows.length, 5)
  assert.equal(rows[0].campaignguard_status, 'source value')
  assert.equal(rows[0].campaignguard_status_2, 'Ready')
  assert.equal(rows[1].campaignguard_status_2, 'Needs attention')
  assert.match(rows[1].campaignguard_issues, /company name is empty/i)
  assert.equal(rows[2].campaignguard_status_2, 'Review warning')
  assert.match(rows[2].campaignguard_issues, /Email format looks invalid/i)
  assert.equal(rows[3].campaignguard_status_2, 'Excluded')
  assert.equal(rows[3].campaignguard_issues, 'Excluded from validation.')
})
