import React, { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useGetMeQuery, setUser } from '../services/user-service'

const AppInitializer = ({ children }) => {
  const dispatch = useDispatch()
  const [loading, setLoading] = useState(true)
  const { data: user } = useGetMeQuery()
  useEffect(() => {
    const initializeApp = async () => {
      await Promise.all([
        dispatch(setUser(user))
      ])
      setLoading(false)
    }

    initializeApp()
  }, [dispatch])

  if (loading) {
    return <div>Loading...</div>
  }

  return children
}

export default AppInitializer
