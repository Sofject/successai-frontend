import React from 'react'
import { createSvgIcon } from '@mui/material/utils'
import { useTheme, alpha } from '@mui/material/styles'

const SavedContactsSvg = (props) => {
  const theme = useTheme()
  const strokeColor = theme.palette.primary.main
  const fillColor = alpha(theme.palette.primary.main, 0.1)

  return (
    <svg
      width='22'
      height='22'
      viewBox='0 0 22 22'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      {...props}
    >
      <rect width='22' height='22' rx='3' fill={fillColor} />
      <path
        d='M11 11.5C12.3807 11.5 13.5 10.3807 13.5 9C13.5 7.61929 12.3807 6.5 11 6.5C9.61929 6.5 8.5 7.61929 8.5 9C8.5 10.3807 9.61929 11.5 11 11.5Z'
        stroke={strokeColor}
        strokeWidth='1.4'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M6.5 15.5C6.5 13.8431 8.34315 12.5 11 12.5C13.6569 12.5 15.5 13.8431 15.5 15.5'
        stroke={strokeColor}
        strokeWidth='1.4'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  )
}

export const SavedContacts = createSvgIcon(<SavedContactsSvg />, 'SavedContacts')
