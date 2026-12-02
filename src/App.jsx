import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import CampaignInspector from './pages/CampaignInspector'
import ValidationReport from './pages/ValidationReport'

function App() {
  const [activePage, setActivePage] = useState('dashboard')

  return (
    <div className="min-h-screen bg-[#f4f6f2] lg:flex">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="min-w-0 flex-1">
        {activePage === 'dashboard' && <Dashboard onNavigate={setActivePage} />}
        {activePage === 'inspector' && <CampaignInspector />}
        {activePage === 'reports' && <ValidationReport />}
      </main>
    </div>
  )
}

export default App
