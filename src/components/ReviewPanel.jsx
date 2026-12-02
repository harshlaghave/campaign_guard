import { useEffect, useState } from 'react'
import { AlertCircle, RotateCcw, UserRoundX } from 'lucide-react'
import {
  extractTemplateVariables,
  findFieldKey,
  getLeadEmail,
  getLeadName,
  normalizeFieldName,
} from '../utils/campaignValidation'

function ReviewPanel({
  lead,
  result,
  activeStep,
  templates,
  headers,
  fieldMappings,
  summary,
  canQuickFixDuplicateMessages,
  onSelectStep,
  onFixDuplicateMessage,
  onUpdateField,
  onMapTemplateField,
  onToggleExcluded,
}) {
  const [editingField, setEditingField] = useState('')
  const [fieldValue, setFieldValue] = useState('')
  const [previewMode, setPreviewMode] = useState('step')

  useEffect(() => {
    setEditingField('')
    setFieldValue('')
  }, [lead?.id])

  useEffect(() => {
    setPreviewMode('step')
  }, [activeStep])

  if (!lead || !result) {
    return (
      <section id="review" aria-labelledby="review-heading" className="scroll-mt-24">
        <PanelHeading title="Review" meta="Inspection" />
        <div className="px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-900">Select a lead to inspect.</p>
          <p className="mt-1 text-[13px] text-slate-600">Preview and findings will appear here.</p>
        </div>
      </section>
    )
  }

  const activeStepResult = result.steps[activeStep]
  const allErrors = getUniqueIssues(result, 'error')
  const allWarnings = getUniqueIssues(result, 'warning')
  const correctionFields = getCorrectableFields([...allErrors, ...allWarnings], lead.fields || {})
  const mappingVariables = getMappingVariables(allErrors, fieldMappings)
  const headerFields = Object.fromEntries(headers.map((header) => [header, true]))
  const quickFixWarnings = canQuickFixDuplicateMessages
    ? allWarnings.filter((issue) => {
        if (issue.type !== 'DUPLICATE_MESSAGE') return false
        const template = templates.find((item) => item.id === issue.templateId)
        return template && !extractTemplateVariables(template.body).some(
          (variable) => normalizeFieldName(variable) === 'first_name',
        )
      })
    : []
  const hasCompanyIssue = correctionFields.some((field) => normalizeFieldName(field) === 'company_name') ||
    allErrors.some((issue) => issue.type === 'MISSING_FIELD' && issue.message.toLowerCase().includes('company name'))

  return (
    <section id="review" aria-labelledby="review-heading" className="scroll-mt-24">
      <PanelHeading
        title="Review"
        meta={summary.errors === 0
          ? 'No leads need attention'
          : summary.errors === 1
            ? '1 lead needs attention'
            : `${summary.errors} leads need attention`}
        status={lead.excluded ? 'Excluded' : allErrors.length ? 'Needs attention' : allWarnings.length ? 'Review warning' : 'Ready'}
      />

      <div className="px-4 py-4 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-900">{getLeadName(lead)}</h3>
            <p className="mt-0.5 truncate text-[13px] text-slate-600">{getLeadEmail(lead)}</p>
          </div>
          {lead.excluded && (
            <span className="shrink-0 rounded border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-1 text-xs font-medium text-slate-700">
              Excluded
            </span>
          )}
        </div>

        {lead.excluded ? (
          <div className="mt-4 border-l-2 border-[#E2E8F0] bg-[#F1F5F9] px-3 py-2.5 text-[13px] leading-relaxed text-slate-600">
            This lead is excluded from validation and will not be included in campaign exports.
          </div>
        ) : allErrors.length ? (
          <div className="mt-4 border-l-2 border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
              <AlertCircle size={13} aria-hidden="true" />
              Needs attention
            </div>
            <ul className="mt-1.5 space-y-1">
              {allErrors.map((issue, index) => (
                <li key={`${issue.type}-${index}`} className="text-[13px] leading-relaxed text-[#B91C1C]">
                  {issue.message}
                </li>
              ))}
            </ul>
            {hasCompanyIssue && (
              <p className="mt-2 border-t border-[#FECACA] pt-2 text-[13px] leading-relaxed text-[#B91C1C]">
                Without a company name, this message would start with an incomplete personalization.
              </p>
            )}
            {allWarnings.length > 0 && (
              <ul className="mt-2 space-y-1 border-t border-[#FECACA] pt-2">
                {allWarnings.map((issue, index) => (
                  <li key={`${issue.type}-${index}`} className="text-[13px] leading-relaxed text-[#B45309]">
                    {issue.message}
                    {quickFixWarnings.includes(issue) && (
                      <button
                        type="button"
                        onClick={() => onFixDuplicateMessage(issue.templateId)}
                        className="ml-1 font-semibold text-[#14532D] underline decoration-[#BBF7D0] underline-offset-2 hover:text-[#166534] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                      >
                        Insert {'{{first_name}}'} into {issue.stepLabel}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : allWarnings.length ? (
          <div className="mt-4 border-l-2 border-[#FDE68A] bg-[#FFFBEB] px-3 py-2.5">
            <ul className="space-y-1">
              {allWarnings.map((issue, index) => (
                <li key={`${issue.type}-${index}`} className="text-[13px] leading-relaxed text-[#B45309]">
                  {issue.message}
                  {quickFixWarnings.includes(issue) && (
                    <button
                      type="button"
                      onClick={() => onFixDuplicateMessage(issue.templateId)}
                      className="ml-1 font-semibold text-[#14532D] underline decoration-[#BBF7D0] underline-offset-2 hover:text-[#166534] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                    >
                      Insert {'{{first_name}}'} into {issue.stepLabel}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-4 border-l-2 border-[#15803D] bg-[#F0FDF4] px-3 py-2.5 text-[13px] leading-relaxed text-[#15803D]">
            No issues found for this lead in the defined checks.
          </div>
        )}

        <section aria-labelledby="preview-heading" className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 id="preview-heading" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Message preview
            </h4>
            <div className="flex max-w-full items-center gap-0.5 overflow-x-auto" role="group" aria-label="Preview message step">
              {result.steps.map((step, index) => (
                <button
                  key={step.templateId}
                  type="button"
                  aria-pressed={previewMode === 'step' && activeStep === index}
                  onClick={() => {
                    setPreviewMode('step')
                    onSelectStep(index)
                  }}
                  className={`min-h-8 shrink-0 border-b-2 px-2 text-xs focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#14532D] ${
                    previewMode === 'step' && activeStep === index
                      ? 'border-[#14532D] font-semibold text-[#14532D]'
                      : 'border-transparent text-[#475569] hover:text-[#475569]'
                  }`}
                >
                  {step.label}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={previewMode === 'all'}
                onClick={() => setPreviewMode('all')}
                className={`min-h-8 shrink-0 border-b-2 px-2 text-xs focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#14532D] ${
                  previewMode === 'all'
                    ? 'border-[#14532D] font-semibold text-[#14532D]'
                    : 'border-transparent text-[#475569] hover:text-[#475569]'
                }`}
              >
                All
              </button>
            </div>
          </div>
          <div className="mt-2 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {(previewMode === 'all' ? result.steps : activeStepResult ? [activeStepResult] : []).map((step) => (
              <div key={step.templateId || step.label} className="py-3">
                {previewMode === 'all' && (
                  <p className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {step.label}
                  </p>
                )}
                <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-900">
                  {renderPreview(step.message)}
                </p>
              </div>
            ))}
            {result.steps.length === 0 && (
              <p className="py-3 text-[13px] leading-relaxed text-slate-600">Add a message step to see a preview.</p>
            )}
          </div>
        </section>

        {mappingVariables.length > 0 && !lead.excluded && (
          <section aria-label="Map template fields" className="mt-4 border-t border-[#E2E8F0] pt-3">
            <p className="mb-2 text-[13px] leading-relaxed text-slate-600">
              Choose the CSV column that fills each message field for every lead.
            </p>
            <div className="space-y-2">
              {mappingVariables.map((variable) => {
                const key = normalizeFieldName(variable)
                const automaticHeader = findFieldKey(headerFields, variable)
                return (
                  <label key={key} className="flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono text-[13px] text-slate-700">{`{{${variable}}}`}</code>
                    <select
                      aria-label={`CSV column for ${variable}`}
                      value={fieldMappings[key] || ''}
                      onChange={(event) => onMapTemplateField(variable, event.target.value)}
                      className="min-h-9 max-w-full rounded border border-[#E2E8F0] bg-white px-2.5 text-[13px] text-slate-800 outline-none focus:border-[#166534] focus:ring-2 focus:ring-[#ECFDF5]"
                    >
                      <option value="">
                        {automaticHeader ? `Automatic match: ${automaticHeader}` : 'Choose a CSV column'}
                      </option>
                      {headers.map((header, index) => (
                        <option key={`${header}-${index}`} value={header}>
                          {header || 'Unnamed column'}
                        </option>
                      ))}
                    </select>
                  </label>
                )
              })}
            </div>
          </section>
        )}

        {correctionFields.length > 0 && !lead.excluded && (
          <section aria-label="Correct lead fields" className="mt-4">
            {editingField ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  const trimmedValue = fieldValue.trim()
                  if (!trimmedValue) return
                  onUpdateField(lead.id, editingField, trimmedValue)
                  setEditingField('')
                }}
              >
                <label htmlFor="lead-field-correction" className="text-[13px] font-medium text-slate-600">
                  {formatFieldLabel(editingField)}
                </label>
                <input
                  id="lead-field-correction"
                  autoFocus
                  type={normalizeFieldName(editingField) === 'email' ? 'email' : 'text'}
                  value={fieldValue}
                  onChange={(event) => setFieldValue(event.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded border border-[#E2E8F0] bg-white px-2.5 text-[15px] leading-relaxed text-slate-900 outline-none focus:border-[#166534] focus:ring-2 focus:ring-[#ECFDF5]"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="submit"
                    disabled={!fieldValue.trim()}
                    className="min-h-9 rounded bg-[#14532D] px-3 text-[13px] font-medium text-white hover:bg-[#166534] disabled:opacity-50"
                  >
                    Save correction
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingField('')}
                    className="min-h-9 rounded px-2.5 text-[13px] font-medium text-slate-700 hover:bg-[#F1F5F9]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {correctionFields.map((field) => (
                  <button
                    key={field}
                    type="button"
                    onClick={() => {
                      const fieldKey = findFieldKey(lead.fields || {}, field) || field
                      setFieldValue(String(lead.fields[fieldKey] || ''))
                      setEditingField(fieldKey)
                    }}
                    className="text-[13px] font-semibold text-[#14532D] underline decoration-[#BBF7D0] underline-offset-2 hover:text-[#166534] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                  >
                    Edit {formatFieldLabel(field).toLowerCase()}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
          <p className="text-[13px] text-slate-600">
            {lead.excluded ? 'Excluded from active checks' : `${summary.included} leads included in checks`}
          </p>
          <button
            type="button"
            onClick={() => onToggleExcluded(lead.id)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded px-2.5 text-[13px] font-medium transition focus-visible:outline-2 focus-visible:outline-[#14532D] ${
              lead.excluded
                ? 'text-[#14532D] hover:bg-[#ECFDF5]'
                : 'text-[#B91C1C] hover:bg-[#FEF2F2]'
            }`}
          >
            {lead.excluded ? <RotateCcw size={13} aria-hidden="true" /> : <UserRoundX size={13} aria-hidden="true" />}
            {lead.excluded ? 'Restore lead' : 'Exclude lead'}
          </button>
        </div>
      </div>
    </section>
  )
}

function PanelHeading({ title, meta, status }) {
  return (
    <div className="flex min-h-[49px] items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        <span className="truncate text-[13px] text-slate-600">{meta}</span>
      </div>
      {status && <StatusChip status={status} />}
    </div>
  )
}

function StatusChip({ status }) {
  const style = status === 'Needs attention'
    ? 'text-[#B91C1C] bg-[#FEF2F2]'
    : status === 'Review warning'
      ? 'text-[#B45309] bg-[#FFFBEB]'
      : status === 'Excluded'
        ? 'text-[#475569] bg-[#F1F5F9]'
        : 'text-[#15803D] bg-[#F0FDF4]'

  return <span className={`shrink-0 rounded px-2 py-1 text-xs font-medium ${style}`}>{status}</span>
}

function renderPreview(message) {
  const chunks = String(message || '').split(/(\[[^\]]+\])/g)
  return chunks.map((chunk, index) => {
    const missingField = chunk.match(/^\[(.+?) (?:missing|unavailable)\]$/i)
    if (missingField) {
      return (
        <span
          key={`${chunk}-${index}`}
          className="rounded-[2px] border border-[#fecaca] bg-[#fef2f2] px-1 font-mono text-xs text-[#b91c1c]"
        >
          missing: {formatMissingField(missingField[1])}
        </span>
      )
    }

    return chunk.startsWith('[') && chunk.endsWith(']') ? (
      <span
        key={`${chunk}-${index}`}
        className="rounded-[2px] bg-[#fef2f2] px-1 font-mono text-xs text-[#b91c1c]"
      >
        {chunk}
      </span>
    ) : (
      <span key={`${chunk}-${index}`}>{chunk}</span>
    )
  })
}

function formatMissingField(field) {
  const normalized = normalizeFieldName(field)
  if (normalized === 'company_name') return 'company'
  if (normalized === 'first_name') return 'first name'
  if (normalized === 'last_name') return 'last name'
  return normalized.replace(/_/g, ' ')
}

function getUniqueIssues(result, severity) {
  const issues = result.steps.flatMap((step) =>
    step.issues
      .filter((issue) => issue.severity === severity)
      .map((issue) => ({ ...issue, templateId: step.templateId, stepLabel: step.label })),
  )
  const unique = new Map()
  for (const issue of issues) {
    unique.set(`${issue.templateId}:${issue.type}:${issue.field || ''}:${issue.message}`, issue)
  }
  return [...unique.values()]
}

function getCorrectableFields(issues, fields) {
  const fieldKeys = new Map()
  for (const issue of issues) {
    if (!['MISSING_FIELD', 'MISSING_EMAIL', 'INVALID_EMAIL'].includes(issue.type) || !issue.field) continue
    const field = findFieldKey(fields, issue.field) || issue.field
    fieldKeys.set(normalizeFieldName(field), field)
  }
  return [...fieldKeys.values()]
}

function getMappingVariables(errors, fieldMappings) {
  const variables = new Map()
  for (const issue of errors) {
    if (issue.type === 'UNKNOWN_VARIABLE' && issue.field) {
      variables.set(normalizeFieldName(issue.field), issue.field)
    }
  }
  for (const variable of Object.keys(fieldMappings)) {
    variables.set(normalizeFieldName(variable), variable)
  }
  return [...variables.values()]
}

function formatFieldLabel(field) {
  return normalizeFieldName(field)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export default ReviewPanel
