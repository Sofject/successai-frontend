import { SvgIcon, useTheme } from '@mui/material'

export const ImportIcon = (props) => {
  return (
    <SvgIcon viewBox='0 0 24 24' {...props}>
      <path
        d='M4 20.3827C4.40471 20.778 4.95361 21 5.52595 21H18.4741C19.0464 21 19.5953 20.778 20 20.3827M12.0012 3V14.9425M12.0012 14.9425L16.9338 10.3793M12.0012 14.9425L7.06859 10.3793'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </SvgIcon>
  )
}

export const ImportIconBlack = (props) => {
  const theme = useTheme()
  return (
    <SvgIcon viewBox='0 0 24 24' sx={{ color: theme.palette.primary.primaryText, ...(props?.sx || {}) }} {...props}>
      <path
        d='M4 20.3827C4.40471 20.778 4.95361 21 5.52595 21H18.4741C19.0464 21 19.5953 20.778 20 20.3827M12.0012 3V14.9425M12.0012 14.9425L16.9338 10.3793M12.0012 14.9425L7.06859 10.3793'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </SvgIcon>
  )
}
