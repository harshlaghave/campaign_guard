import { AlertCircle, Check, MinusCircle } from 'lucide-react'
import { getLeadCompany, getLeadEmail, getLeadName } from '../utils/campaignValidation'

function LeadTable({ leads, results, selectedLeadId, onSelectLead }) {
  const resultByLeadId = new Map(results.map((result) => [result.leadId, result]))

  if (leads.length === 0) {
    return (
      <div className="px-5 py-10 text-center sm:px-8">
        <p className="text-[13px] font-medium text-[#35463d]">Your lead list will appear here.</p>
        <p className="mt-1 text-[12px] text-[#7d8780]">
          Upload a CSV with a header row to begin reviewing messages.
        </p>
      </div>
    )
  }

  return (
    <div className="max-h-[420px] overflow-auto overscroll-contain sm:max-h-[480px]">
      <table className="w-full min-w-[700px] border-collapse text-left text-[12px]">
        <thead className="sticky top-0 z-10 bg-[#f7f8f6] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#727b74]">
          <tr>
            <th scope="col" className="w-[28%] border-b border-[#e5e8e4] px-4 py-2.5">Prospect</th>
            <th scope="col" className="w-[21%] border-b border-[#e5e8e4] px-3 py-2.5">Company</th>
            <th scope="col" className="w-[17%] border-b border-[#e5e8e4] px-3 py-2.5">Message status</th>
            <th scope="col" className="w-[24%] border-b border-[#e5e8e4] px-3 py-2.5">Issue</th>
            <th scope="col" className="w-[10%] border-b border-[#e5e8e4] px-3 py-2.5">Action</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => {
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
                className={`border-b border-[#edf0ec] last:border-b-0 ${
                  selected ? 'bg-[#f4f7f3]' : 'bg-white hover:bg-[#fafbf9]'
                } ${lead.excluded ? 'text-[#949b96]' : ''}`}
              >
                <td className="px-4 py-0">
                  <button
                    type="button"
                    onClick={() => onSelectLead(lead.id)}
                    aria-current={selected ? 'true' : undefined}
                    className="block min-h-[52px] w-full py-2 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3D6854]"
                  >
                    <span className={`block truncate font-medium ${selected ? 'text-[#2e5440]' : 'text-[#34443b]'}`}>
                      {getLeadName(lead)}
                    </span>
                    <span className="mt-0.5 block max-w-[190px] truncate text-[10px] text-[#879089]">
                      {getLeadEmail(lead)}
                    </span>
                  </button>
                </td>
                <td className="max-w-0 px-3 py-2">
                  <span className={`block truncate ${getLeadCompany(lead) ? 'text-[#4d5b52]' : 'text-[#a16448]'}`}>
                    {getLeadCompany(lead) || 'Missing company'}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <StatusLabel status={status} />
                </td>
                <td className="max-w-0 px-3 py-2">
                  <span className="block truncate text-[#717b74]" title={firstIssue?.message}>
                    {lead.excluded ? 'Not included in checks' : firstIssue?.message || '—'}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => onSelectLead(lead.id)}
                    aria-label={`Review ${getLeadName(lead)}`}
                    className="rounded px-1.5 py-1 text-[11px] font-medium text-[#3d6854] hover:bg-[#edf3ed] focus-visible:outline-2 focus-visible:outline-[#3D6854]"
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
  )
}

function StatusLabel({ status }) {
  const icon = {
    Ready: <Check size={12} />,
    'Needs attention': <AlertCircle size={12} />,
    'Check warning': <AlertCircle size={12} />,
    Excluded: <MinusCircle size={12} />,
  }[status]
  const color = {
    Ready: 'text-[#4c755a]',
    'Needs attention': 'text-[#a35445]',
    'Check warning': 'text-[#95703d]',
    Excluded: 'text-[#879089]',
  }[status]

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-medium ${color}`}>
      {icon}
      {status}
    </span>
  )
}

export default LeadTable
