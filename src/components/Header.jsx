import { Bell, ChevronDown } from 'lucide-react'

function Header({ title, description, action }) {
  return (
    <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {action}
          <button
            type="button"
            className="relative hidden rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 sm:block"
            aria-label="Notifications"
            title="No unread notifications"
          >
            <Bell size={18} />
          </button>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-50"
            aria-label="Open account menu"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
              HS
            </div>
            <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
