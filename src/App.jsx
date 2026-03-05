import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import ApprovalQueue from './pages/ApprovalQueue'
import KBLibrary from './pages/KBLibrary'
import Simulate from './pages/Simulate'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="approvals" element={<ApprovalQueue />} />
          <Route path="library" element={<KBLibrary />} />
          <Route path="simulate" element={<Simulate />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
