import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './index.css'
import AppRoutes from './routes/AppRoutes.jsx'
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx'
import { LoadingProvider } from './context/LoadingContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { GlobalLoader } from './components/common/GlobalLoader.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <LoadingProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <GlobalLoader />
            <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
          </BrowserRouter>
        </AuthProvider>
      </LoadingProvider>
    </ErrorBoundary>
  </StrictMode>,
)
