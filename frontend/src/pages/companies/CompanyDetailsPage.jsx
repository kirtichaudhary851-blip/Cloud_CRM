import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FiArrowLeft, FiBriefcase } from 'react-icons/fi'
import { Breadcrumb } from '../../components/common/Breadcrumb.jsx'
import { EmptyState } from '../../components/common/EmptyState.jsx'
import { CompanyDetails } from '../../components/companies/CompanyDetails.jsx'
import { CompanyDetailsSkeleton } from '../../components/companies/CompanyDetailsSkeleton.jsx'
import { DUMMY_COMPANIES } from '../../constants/dummyCompanies.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

const LOAD_DELAY_MS = 400

// Phase 6A equivalent of ContactDetailsPage.jsx, but looking the company up
// in the dummy array (Array.find by `:id`) instead of a real
// `GET /api/v1/companies/:id` call — Phase 6B swaps this lookup for the real
// request and the RBAC/"not found" handling that comes with it.
export function CompanyDetailsPage() {
  const { id } = useParams()
  const [company, setCompany] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => {
      setCompany(DUMMY_COMPANIES.find((item) => item.id === id) ?? null)
      setIsLoading(false)
    }, LOAD_DELAY_MS)
    return () => clearTimeout(timer)
  }, [id])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: ROUTE_PATHS.HOME },
            { label: 'Companies', path: ROUTE_PATHS.COMPANIES },
            { label: company ? company.name : 'Not found' },
          ]}
        />
        <Link
          to={ROUTE_PATHS.COMPANIES}
          className="mt-1 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600"
        >
          <FiArrowLeft size={14} />
          Back to Companies
        </Link>
      </div>

      {isLoading ? (
        <CompanyDetailsSkeleton />
      ) : company ? (
        <CompanyDetails company={company} />
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <EmptyState
            icon={FiBriefcase}
            title="Company not found"
            subtitle="This company may have been deleted, or the link is incorrect."
          />
        </div>
      )}
    </div>
  )
}
