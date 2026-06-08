import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const FreeForeverConfirmation = () => {
  const navigate = useNavigate()

  useEffect(() => {
    navigate('/settingsUpdated')
  }, [navigate])

  return (
    <></>
  )
}

export default FreeForeverConfirmation
