const workflowSteps = [
  { id: 'campaign', label: 'Campaign' },
  { id: 'lead-list', label: 'Lead list' },
  { id: 'review', label: 'Review' },
]

function WorkflowNavigation({ activeStep, onNavigate }) {
  return (
    <nav aria-label="Campaign workflow" className="border-b border-[#E2E8F0] bg-white">
      <ol className="mx-auto flex max-w-[1480px] gap-1 overflow-x-auto px-4 sm:px-7 lg:px-8">
        {workflowSteps.map((step, index) => {
          const current = activeStep === step.id

          return (
            <li key={step.id} className="shrink-0">
              <button
                type="button"
                aria-current={current ? 'step' : undefined}
                onClick={() => onNavigate(step.id)}
                className={`flex min-h-[46px] items-center gap-2 border-b-2 px-2.5 text-[12px] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#14532D] sm:gap-2.5 sm:px-3 sm:text-[13px] ${
                  current
                    ? 'border-[#14532D] font-semibold text-[#14532D]'
                    : 'border-transparent text-[#475569] hover:text-[#475569]'
                }`}
              >
                <span
                  className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border text-[10px] font-medium ${
                    current
                      ? 'border-[#14532D] bg-[#14532D] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#475569]'
                  }`}
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                {step.label}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default WorkflowNavigation
