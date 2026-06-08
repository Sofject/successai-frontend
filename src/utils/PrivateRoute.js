import { Outlet } from 'react-router-dom'

import DomainChecker from '@utils/DomainChecker'
import { AuthProvider } from '@auth/auth'
import isLoggedIn from '@utils/is-logged-in'

export default function PrivateRoute () {
  if (!isLoggedIn()) {
    return <DomainChecker />
  }

  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  )
}
