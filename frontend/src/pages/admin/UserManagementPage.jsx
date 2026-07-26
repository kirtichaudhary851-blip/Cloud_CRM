import { useEffect, useState } from 'react'
import { getUsers, updateUserRole, updateUserStatus } from '../../services/userService.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { SectionTitle } from '../../components/dashboard/SectionTitle.jsx'
import { Spinner } from '../../components/common/Spinner.jsx'
import { classNames } from '../../utils/classNames.js'
import { showSuccess, showError } from '../../utils/toast.js'
import { ROLES } from '../../constants/roles.js'
import { USER_STATUS } from '../../constants/userStatus.js'

const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.SALES_MANAGER]: 'Sales Manager',
  [ROLES.SALES_EXECUTIVE]: 'Sales Executive',
}

// Admin-only (route already gated by RoleProtectedRoute — see
// AppRoutes.jsx). The real gate is the backend's authorizeRoles on every
// /api/v1/users/* route (user.routes.js); a Sales Manager/Executive can
// never successfully call these endpoints even if they somehow load this
// component.
export function UserManagementPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  // Tracks which single row has a request in flight, so only that row's
  // controls disable instead of the whole table.
  const [updatingUserId, setUpdatingUserId] = useState(null)

  useEffect(() => {
    getUsers()
      .then((response) => setUsers(response.data.users))
      .catch((error) => showError(error.message))
      .finally(() => setIsLoading(false))
  }, [])

  const handleRoleChange = async (userId, role) => {
    setUpdatingUserId(userId)
    try {
      const response = await updateUserRole(userId, role)
      setUsers((prev) => prev.map((item) => (item._id === userId ? response.data.user : item)))
      showSuccess('Role updated.')
    } catch (error) {
      showError(error.message)
    } finally {
      setUpdatingUserId(null)
    }
  }

  const handleStatusToggle = async (targetUser) => {
    const nextStatus = targetUser.status === USER_STATUS.ACTIVE ? USER_STATUS.INACTIVE : USER_STATUS.ACTIVE

    setUpdatingUserId(targetUser._id)
    try {
      const response = await updateUserStatus(targetUser._id, nextStatus)
      setUsers((prev) => prev.map((item) => (item._id === targetUser._id ? response.data.user : item)))
      showSuccess(nextStatus === USER_STATUS.ACTIVE ? 'User activated.' : 'User deactivated.')
    } catch (error) {
      showError(error.message)
    } finally {
      setUpdatingUserId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <SectionTitle title="User Management" subtitle="Admin only — manage roles and account status for every user." />

        {isLoading ? (
          <div className="flex justify-center py-10">
            <Spinner size="lg" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 pr-4 font-medium">Role</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((rowUser) => {
                  const isSelf = rowUser._id === currentUser?._id
                  const isUpdating = updatingUserId === rowUser._id

                  return (
                    <tr key={rowUser._id} className="border-b border-gray-100 last:border-0">
                      <td className="py-3 pr-4 font-medium text-gray-900">
                        {rowUser.fullName} {isSelf && <span className="text-xs font-normal text-gray-400">(you)</span>}
                      </td>
                      <td className="py-3 pr-4 text-gray-600">{rowUser.email}</td>
                      <td className="py-3 pr-4">
                        <select
                          value={rowUser.role}
                          disabled={isUpdating}
                          onChange={(event) => handleRoleChange(rowUser._id, event.target.value)}
                          className="rounded-lg border border-gray-300 px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                        >
                          {Object.values(ROLES).map((role) => (
                            <option key={role} value={role}>
                              {ROLE_LABELS[role]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={classNames(
                            'rounded-full px-2 py-1 text-xs font-medium',
                            rowUser.status === USER_STATUS.ACTIVE
                              ? 'bg-primary-50 text-primary-700'
                              : 'bg-danger-500/10 text-danger-600',
                          )}
                        >
                          {rowUser.status === USER_STATUS.ACTIVE ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          disabled={isSelf || isUpdating}
                          onClick={() => handleStatusToggle(rowUser)}
                          title={isSelf ? "You can't deactivate your own account." : undefined}
                          className="text-xs font-medium text-primary-600 hover:underline disabled:cursor-not-allowed disabled:text-gray-300 disabled:no-underline"
                        >
                          {rowUser.status === USER_STATUS.ACTIVE ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
