import React from 'react'
import { Navigate } from 'react-router-dom'
import useUserVerification from 'src/hooks/useUserVerification'
const ProtectConnectRoute = ({ children }) => {
  const { shouldDisableButton: isDisabledButton } = useUserVerification({ fetchAccountData: true })
  if (isDisabledButton) {
    return <Navigate to='404' />
  }
  return children
}

export default ProtectConnectRoute
