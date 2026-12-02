import { useEffect, useState } from 'react'
import { AlertCircle, RotateCcw, UserRoundX } from 'lucide-react'
import { findFieldKey, getLeadEmail, getLeadName, normalizeFieldName } from '../utils/campaignValidation'

function ReviewPanel({
  lead,
  result,
  activeStep,
  headers,
  fieldMappings,
  summary,
  onUpdateField,
  onMapTemplateField,
  onToggleExcluded,
}) {
  const [editingField, setEditingField] = useState('')
  const [fieldValue, setFieldValue] = useState('')

  useEffect(() => {
    setEditingField('')
    setFieldValue('')
  }, [lead?.id])

  if (!lead || !result) {
    return (
      <section id="review" aria-labelledby="review-heading" className="scroll-mt-24">
        <PanelHeading title="Review" meta="Inspection" />
        <div className="px-4 py-8 text-center">
          <p className="text-[13px] font-medium text-[#35463d]">Select a lead to inspect.</p>
          <p className="mt-1 text-[12px] text-[#7d8780]">Preview and findings will appear here.</p>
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
            <h3 className="truncate text-[14px] font-semibold text-[#283931]">{getLeadName(lead)}</h3>
            <p className="mt-0.5 truncate text-[11px] text-[#78837b]">{getLeadEmail(lead)}</p>
          </div>
          {lead.excluded && (
            <span className="shrink-0 rounded border border-[#e2e5e1] bg-[#f4f5f3] px-2 py-1 text-[10px] text-[#747d76]">
              Excluded
            </span>
          )}
        </div>

        {lead.excluded ? (
          <div className="mt-4 border-l-2 border-[#cbd3cc] bg-[#f7f8f6] px-3 py-2.5 text-[12px] leading-5 text-[#68736b]">
            This lead is excluded from validation and will not be included in campaign exports.
          </div>
        ) : allErrors.length ? (
          <div className="mt-4 border-l-2 border-[#b45f50] bg-[#fbf6f4] px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#984d40]">
              <AlertCircle size={13} aria-hidden="true" />
              Needs attention
            </div>
            <ul className="mt-1.5 space-y-1">
              {allErrors.map((issue, index) => (
                <li key={`${issue.type}-${index}`} className="text-[11px] leading-[1.55] text-[#704d46]">
                  {issue.message}
                </li>
              ))}
            </ul>
            {hasCompanyIssue && (
              <p className="mt-2 border-t border-[#f0e2dd] pt-2 text-[10px] leading-[1.5] text-[#80554c]">
                Without a company name, this message would start with an incomplete personalization.
              </p>
            )}
            {allWarnings.length > 0 && (
              <ul className="mt-2 space-y-1 border-t border-[#f0e2dd] pt-2">
                {allWarnings.map((issue, index) => (
                  <li key={`${issue.type}-${index}`} className="text-[11px] leading-[1.55] text-[#755e3f]">
                    {issue.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : allWarnings.length ? (
          <div className="mt-4 border-l-2 border-[#b68a4b] bg-[#fbf8f1] px-3 py-2.5">
            <ul className="space-y-1">
              {allWarnings.map((issue, index) => (
                <li key={`${issue.type}-${index}`} className="text-[11px] leading-[1.55] text-[#755e3f]">
                  {issue.message}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-4 border-l-2 border-[#62866a] bg-[#f3f7f2] px-3 py-2.5 text-[11px] leading-[1.55] text-[#4c6b51]">
            No issues found for this lead in the defined checks.
          </div>
        )}

        <section aria-labelledby="preview-heading" className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <h4 id="preview-heading" className="text-[10px] font-semibold uppercase tracking-[0.09em] text-[#707a73]">
              Message preview
            </h4>
            <span className="font-mono text-[10px] text-[#838d85]">{activeStepResult?.label || 'No step'}</span>
          </div>
          <p className="mt-2 whitespace-pre-wrap break-words border-y border-[#ecefeb] py-3 text-[12px] leading-[1.7] text-[#39483f]">
            {activeStepResult ? renderPreview(activeStepResult.message) : 'Add a message step to see a preview.'}
          </p>
        </section>

        {mappingVariables.length > 0 && !lead.excluded && (
          <section aria-label="Map template fields" className="mt-4 border-t border-[#ecefeb] pt-3">
            <p className="mb-2 text-[10px] leading-[1.5] text-[#737d75]">
              Choose the CSV column that fills each message field for every lead.
            </p>
            <div className="space-y-2">
              {mappingVariables.map((variable) => {
                const key = normalizeFieldName(variable)
                const automaticHeader = findFieldKey(headerFields, variable)
                return (
                  <label key={key} className="flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono text-[10px] text-[#59675d]">{`{{${variable}}}`}</code>
                    <select
                      aria-label={`CSV column for ${variable}`}
                      value={fieldMappings[key] || ''}
                      onChange={(event) => onMapTemplateField(variable, event.target.value)}
                      className="min-h-8 max-w-full rounded border border-[#dfe4df] bg-white px-2 text-[10px] text-[#45564b] outline-none focus:border-[#6f987b] focus:ring-2 focus:ring-[#e8f0e8]"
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
                <label htmlFor="lead-field-correction" className="text-[11px] font-medium text-[#4d5b52]">
                  {formatFieldLabel(editingField)}
                </label>
                <input
                  id="lead-field-correction"
                  autoFocus
                  type={normalizeFieldName(editingField) === 'email' ? 'email' : 'text'}
                  value={fieldValue}
                  onChange={(event) => setFieldValue(event.target.value)}
                  className="mt-1.5 min-h-9 w-full rounded border border-[#cfd9ce] bg-white px-2.5 text-[12px] text-[#283931] outline-none focus:border-[#6f987b] focus:ring-2 focus:ring-[#e5eee7]"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="submit"
                    disabled={!fieldValue.trim()}
                    className="min-h-8 rounded bg-[#3D6854] px-2.5 text-[11px] font-medium text-white hover:bg-[#315743] disabled:opacity-50"
                  >
                    Save correction
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingField('')}
                    className="min-h-8 rounded px-2 text-[11px] font-medium text-[#69756d] hover:bg-[#f1f3f0]"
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
                    className="text-[11px] font-semibold text-[#3d6854] underline decoration-[#b4c6b7] underline-offset-2 hover:text-[#294b39] focus-visible:outline-2 focus-visible:outline-[#3D6854]"
                  >
                    Edit {formatFieldLabel(field).toLowerCase()}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ecefeb] pt-3">
          <p className="text-[10px] text-[#818a83]">
            {lead.excluded ? 'Excluded from active checks' : `${summary.included} leads included in checks`}
          </p>
          <button
            type="button"
            onClick={() => onToggleExcluded(lead.id)}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded px-2 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-[#3D6854] ${
              lead.excluded
                ? 'text-[#3d6854] hover:bg-[#edf3ed]'
                : 'text-[#8f5146] hover:bg-[#fbf3f1]'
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
    <div className="flex min-h-[49px] items-center justify-between gap-3 border-b border-[#e6e9e5] px-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <h2 className="text-[13px] font-semibold text-[#293a31]">{title}</h2>
        <span className="truncate text-[10px] text-[#838c85]">{meta}</span>
      </div>
      {status && <StatusChip status={status} />}
    </div>
  )
}

function StatusChip({ status }) {
  const style = status === 'Needs attention'
    ? 'text-[#9b5144] bg-[#fbf1ee]'
    : status === 'Review warning'
      ? 'text-[#896a3d] bg-[#f9f4e9]'
      : status === 'Excluded'
        ? 'text-[#727c75] bg-[#f0f2ef]'
        : 'text-[#4b7154] bg-[#eff5ee]'

  return <span className={`shrink-0 rounded px-2 py-1 text-[9px] font-medium ${style}`}>{status}</span>
}

function renderPreview(message) {
  const chunks = message.split(/(\[[^\]]+\])/g)
  return chunks.map((chunk, index) =>
    chunk.startsWith('[') && chunk.endsWith(']') ? (
      <span
        key={`${chunk}-${index}`}
        className="rounded-[2px] bg-[#f8eee9] px-1 font-mono text-[10px] text-[#a25341]"
      >
        {chunk}
      </span>
    ) : (
      <span key={`${chunk}-${index}`}>{chunk}</span>
    ),
  )
}

function getUniqueIssues(result, severity) {
  const issues = result.steps.flatMap((step) =>
    step.issues.filter((issue) => issue.severity === severity),
  )
  const unique = new Map()
  for (const issue of issues) {
    unique.set(`${issue.type}:${issue.field || ''}:${issue.message}`, issue)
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
