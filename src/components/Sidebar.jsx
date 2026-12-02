import { LayoutDashboard, ClipboardCheck, FileBarChart, Menu, X } from 'lucide-react'
import { useState } from 'react'
import BrandLogo from './BrandLogo'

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
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[#e5e9e3] bg-[#fbfcf9] px-4 lg:hidden">
        <BrandLogo compact />
        <button
          type="button"
          className="rounded-lg p-2 text-[#50615A] transition hover:bg-[#edf1eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E7964]"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {menuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-x-0 top-16 bottom-0 z-20 bg-[#20342d]/20 lg:hidden"
        />
      )}

      <aside
        className={`${menuOpen ? 'flex' : 'hidden'} fixed inset-x-0 top-16 z-30 max-h-[calc(100dvh-4rem)] flex-col overflow-y-auto border-b border-[#e5e9e3] bg-[#fbfcf9] px-4 py-4 shadow-lg lg:sticky lg:top-0 lg:flex lg:h-screen lg:max-h-none lg:w-[252px] lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5 lg:py-6 lg:shadow-none`}
      >
        <div className="hidden px-2 pb-8 lg:block">
          <BrandLogo />
        </div>

        <nav id="primary-navigation" className="space-y-1" aria-label="Main navigation">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E7964] ${
                  isActive
                    ? 'bg-[#eaf1ea] text-[#285C48]'
                    : 'text-[#58675F] hover:bg-[#f0f3ef] hover:text-[#20342d]'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} aria-hidden="true" />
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
