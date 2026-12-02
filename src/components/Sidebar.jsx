import { LayoutDashboard, ClipboardCheck, FileBarChart, ShieldCheck, Menu, X } from 'lucide-react'
import { useState } from 'react'

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inspector', label: 'Campaign inspector', icon: ClipboardCheck },
  { id: 'reports', label: 'Validation reports', icon: FileBarChart },
]

function Sidebar({ activePage, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)

  function navigate(pageId) {
    onNavigate(pageId)
    setMenuOpen(false)
  }

  return (
    <>
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <ShieldCheck size={20} strokeWidth={2.2} />
          </div>
          <span className="font-semibold text-slate-900">CampaignGuard</span>
        </div>
        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      <aside
        className={`${menuOpen ? 'flex' : 'hidden'} fixed inset-x-0 top-16 bottom-0 z-30 flex-col border-r border-slate-200 bg-white px-3 py-5 lg:static lg:flex lg:h-screen lg:w-[248px] lg:shrink-0 lg:px-4`}
      >
        <div className="hidden items-center gap-3 px-2 pb-7 lg:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <ShieldCheck size={21} strokeWidth={2.2} />
          </div>
          <div>
            <p className="font-semibold tracking-tight text-slate-950">CampaignGuard</p>
            <p className="text-xs text-slate-500">Message quality checks</p>
          </div>
        </div>

        <nav className="space-y-1" aria-label="Main navigation">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                {item.label}
              </button>
            )
          })}
        </nav>

      </aside>
    </>
  )
}

export default Sidebar
