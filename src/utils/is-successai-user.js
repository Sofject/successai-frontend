import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import LoaderCircle from 'src/pages/LoaderCircle'
import useUserVerification from 'src/hooks/useUserVerification'

const SuccessAIRoute = ({ element: Component, ...rest }) => {
  const user = useSelector((state) => state.user || [])
  const { isWhiteLabelUser, isExcludedIntegrationFeature } = useUserVerification()

  if (user.length === 0 || user === undefined) {
    return <LoaderCircle />
  }

  if (isExcludedIntegrationFeature && isWhiteLabelUser) {
    return <Navigate to='/accounts' />
  }

  return <Component {...rest} />
}

export default SuccessAIRoute
