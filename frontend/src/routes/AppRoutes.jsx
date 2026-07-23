import { Routes, Route } from 'react-router-dom'
import App from '../App.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
    </Routes>
  )
}

export default AppRoutes
