import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, Check, MinusCircle } from 'lucide-react'
import { getLeadCompany, getLeadEmail, getLeadName } from '../utils/campaignValidation'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'warning', label: 'Warnings' },
  { id: 'attention', label: 'Need attention' },
  { id: 'excluded', label: 'Excluded' },
]

function LeadTable({
  campaignId,
  leads,
  results,
  selectedLeadId,
  onSelectLead,
  onSetLeadsExcluded,
}) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const resultByLeadId = useMemo(
    () => new Map(results.map((result) => [result.leadId, result])),
    [results],
  )

  useEffect(() => {
    setSelectedIds(new Set())
    setActiveFilter('all')
  }, [campaignId])

  useEffect(() => {
    setSelectedIds((current) => new Set([...current].filter((id) => leads.some((lead) => lead.id === id))))
  }, [leads])

  const counts = Object.fromEntries(filters.map((filter) => [
    filter.id,
    filter.id === 'all'
      ? leads.length
      : leads.filter((lead) => getLeadStatus(lead, resultByLeadId.get(lead.id)) === filter.id).length,
  ]))
  const visibleLeads = leads.filter((lead) =>
    activeFilter === 'all' || getLeadStatus(lead, resultByLeadId.get(lead.id)) === activeFilter,
  )
  const selectedIncluded = leads.filter((lead) => selectedIds.has(lead.id) && !lead.excluded)
  const selectedExcluded = leads.filter((lead) => selectedIds.has(lead.id) && lead.excluded)
  const allVisibleSelected = visibleLeads.length > 0 && visibleLeads.every((lead) => selectedIds.has(lead.id))

  function setVisibleSelection(checked) {
    setSelectedIds((current) => {
      const next = new Set(current)
      for (const lead of visibleLeads) {
        if (checked) next.add(lead.id)
        else next.delete(lead.id)
      }
      return next
    })
  }

  if (leads.length === 0) {
    return (
      <div className="px-5 py-10 text-center sm:px-8">
        <p className="text-[13px] font-medium text-[#0F172A]">Your lead list will appear here.</p>
        <p className="mt-1 text-[12px] text-[#475569]">
          Upload a CSV with a header row to begin reviewing messages.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter leads">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={activeFilter === filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`min-h-7 rounded px-2 text-[10px] font-medium focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                activeFilter === filter.id
                  ? 'bg-[#ECFDF5] text-[#14532d]'
                  : 'text-[#475569] hover:bg-[#F1F5F9]'
              }`}
            >
              {filter.label} <span className="ml-0.5 font-mono tabular-nums">{counts[filter.id]}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[10px] text-[#475569]" aria-live="polite">
            {selectedIds.size ? `${selectedIds.size} selected` : ''}
          </span>
          <button
            type="button"
            disabled={selectedIncluded.length === 0}
            onClick={() => onSetLeadsExcluded(selectedIncluded.map((lead) => lead.id), true)}
            className="min-h-7 rounded border border-[#E2E8F0] px-2 text-[10px] font-medium text-[#475569] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#14532D] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Exclude selected
          </button>
          <button
            type="button"
            disabled={selectedExcluded.length === 0}
            onClick={() => {
              onSetLeadsExcluded(selectedExcluded.map((lead) => lead.id), false)
              setActiveFilter('all')
            }}
            className="min-h-7 rounded border border-[#E2E8F0] px-2 text-[10px] font-medium text-[#475569] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#14532D] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Include selected
          </button>
        </div>
      </div>

      <div className="max-h-[420px] overflow-auto overscroll-contain sm:max-h-[480px]">
        <table className="w-full min-w-[740px] border-collapse text-left text-[12px]">
          <thead className="sticky top-0 z-10 bg-[#F1F5F9] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#475569]">
            <tr>
              <th scope="col" className="w-9 border-b border-[#E2E8F0] px-3 py-2.5">
                <input
                  type="checkbox"
                  aria-label="Select all visible leads"
                  checked={allVisibleSelected}
                  onChange={(event) => setVisibleSelection(event.target.checked)}
                  className="h-3.5 w-3.5 accent-[#14532d] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                />
              </th>
              <th scope="col" className="w-[27%] border-b border-[#E2E8F0] px-3 py-2.5">Prospect</th>
              <th scope="col" className="w-[20%] border-b border-[#E2E8F0] px-3 py-2.5">Company</th>
              <th scope="col" className="w-[17%] border-b border-[#E2E8F0] px-3 py-2.5">Message status</th>
              <th scope="col" className="w-[24%] border-b border-[#E2E8F0] px-3 py-2.5">Issue</th>
              <th scope="col" className="w-[10%] border-b border-[#E2E8F0] px-3 py-2.5">Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleLeads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[11px] text-[#475569]">
                  No leads match this filter.
                </td>
              </tr>
            ) : visibleLeads.map((lead) => {
              const result = resultByLeadId.get(lead.id)
              const status = lead.excluded
                ? 'Excluded'
                : result?.steps.some((step) => step.issues.some((issue) => issue.severity === 'error'))
                  ? 'Needs attention'
                  : result?.steps.some((step) => step.issues.some((issue) => issue.severity === 'warning'))
                    ? 'Check warning'
                    : 'Ready'
              const firstIssue = result?.steps.flatMap((step) => step.issues)[0]
              const selected = selectedLeadId === lead.id

              return (
                <tr
                  key={lead.id}
                  className={`border-b border-[#E2E8F0] last:border-b-0 ${
                    selected ? 'bg-[#ECFDF5]' : 'bg-white hover:bg-[#F1F5F9]'
                  } ${lead.excluded ? 'text-[#94A3B8]' : ''}`}
                >
                  <td className="px-3 py-0">
                    <input
                      type="checkbox"
                      aria-label={`Select ${getLeadName(lead)}`}
                      checked={selectedIds.has(lead.id)}
                      onChange={(event) => {
                        setSelectedIds((current) => {
                          const next = new Set(current)
                          if (event.target.checked) next.add(lead.id)
                          else next.delete(lead.id)
                          return next
                        })
                      }}
                      className="h-3.5 w-3.5 accent-[#14532d] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                    />
                  </td>
                  <td className="px-3 py-0">
                    <button
                      type="button"
                      onClick={() => onSelectLead(lead.id)}
                      aria-current={selected ? 'true' : undefined}
                      className="block min-h-[52px] w-full py-2 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#14532D]"
                    >
                      <span className={`block truncate font-medium ${selected ? 'text-[#14532d]' : 'text-[#0F172A]'}`}>
                        {getLeadName(lead)}
                      </span>
                      <span className="mt-0.5 block max-w-[190px] truncate text-[10px] text-[#94A3B8]">
                        {getLeadEmail(lead)}
                      </span>
                    </button>
                  </td>
                  <td className="max-w-0 px-3 py-2">
                    <span className={`block truncate ${getLeadCompany(lead) ? 'text-[#475569]' : 'text-[#b91c1c]'}`}>
                      {getLeadCompany(lead) || 'Missing company'}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <StatusLabel status={status} />
                  </td>
                  <td className="max-w-0 px-3 py-2">
                    <span className="block truncate text-[#475569]" title={firstIssue?.message}>
                      {lead.excluded ? 'Not included in checks' : firstIssue?.message || '—'}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => onSelectLead(lead.id)}
                      aria-label={`Review ${getLeadName(lead)}`}
                      className="rounded px-1.5 py-1 text-[11px] font-medium text-[#14532d] hover:bg-[#ECFDF5] focus-visible:outline-2 focus-visible:outline-[#14532D]"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function getLeadStatus(lead, result) {
  if (lead.excluded) return 'excluded'
  if (result?.steps.some((step) => step.issues.some((issue) => issue.severity === 'error'))) {
    return 'attention'
  }
  if (result?.steps.some((step) => step.issues.some((issue) => issue.severity === 'warning'))) {
    return 'warning'
  }
  return 'ready'
}

function StatusLabel({ status }) {
  const icon = {
    Ready: <Check size={12} />,
    'Needs attention': <AlertCircle size={12} />,
    'Check warning': <AlertCircle size={12} />,
    Excluded: <MinusCircle size={12} />,
  }[status]
  const color = {
    Ready: 'text-[#15803d]',
    'Needs attention': 'text-[#b91c1c]',
    'Check warning': 'text-[#b45309]',
    Excluded: 'text-[#94A3B8]',
  }[status]

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-medium ${color}`}>
      {icon}
      {status}
    </span>
  )
}

export default LeadTable
