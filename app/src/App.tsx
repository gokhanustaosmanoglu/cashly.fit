import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Panel } from './sayfa/Panel'
import { MukellefDetay } from './sayfa/MukellefDetay'

function UstBar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-lg font-semibold tracking-tight text-teal-700">Cashly</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
            Müşavir paneli
          </span>
        </Link>
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <span className="hidden sm:inline">Gökhan Ustaosmanoğlu, SMMM</span>
          <span className="grid size-8 place-items-center rounded-full bg-teal-700 text-xs font-medium text-white">
            GU
          </span>
        </div>
      </div>
    </header>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <UstBar />
        <Routes>
          <Route path="/" element={<Panel />} />
          <Route path="/mukellef/:id" element={<MukellefDetay />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
