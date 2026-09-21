import { Routes, Route } from 'react-router-dom'
import { Layout } from './layouts/Layout'
import LandingPage from './pages/LandingPage'
import AssessPage from './pages/AssessPage'
import ResultPage from './pages/ResultPage'
import InsightsPage from './pages/InsightsPage'
import MethodologyPage from './pages/MethodologyPage'
import DatasetPage from './pages/DatasetPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<LandingPage />} />
        <Route path="assess" element={<AssessPage />} />
        <Route path="result" element={<ResultPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="methodology" element={<MethodologyPage />} />
        <Route path="dataset" element={<DatasetPage />} />
      </Route>
    </Routes>
  )
}

export default App
