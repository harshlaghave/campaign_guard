import Header from '../components/Header'
import { FileBarChart } from 'lucide-react'

function ValidationReport() {
  return (
    <>
      <Header title="Validation reports" description="Review validation results for imported campaigns." />
      <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8">
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <FileBarChart size={22} />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-950">No validation report yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Reports will appear after leads and message templates are validated.
          </p>
        </div>
      </div>
    </>
  )
}

export default ValidationReport
