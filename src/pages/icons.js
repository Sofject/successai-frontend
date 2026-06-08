import { Helmet } from 'react-helmet-async'
import CogIcon from '@heroicons/react/24/solid/CogIcon'
import DocumentTextIcon from '@heroicons/react/24/solid/DocumentTextIcon'
import HomeIcon from '@heroicons/react/24/solid/HomeIcon'
import ShoppingCartIcon from '@heroicons/react/24/solid/ShoppingCartIcon'
import StarIcon from '@heroicons/react/24/solid/StarIcon'
import {
  Box,
  Card,
  Container,
  Link,
  Stack,
  SvgIcon,
  Typography,
  Unstable_Grid2 as Grid
} from '@mui/material'
import { useTheme } from '@emotion/react'

const icons = [
  { component: <CogIcon />, key: 'cog' },
  { component: <DocumentTextIcon />, key: 'document' },
  { component: <HomeIcon />, key: 'home' },
  { component: <ShoppingCartIcon />, key: 'cart' },
  { component: <StarIcon />, key: 'star' }
]
const Page = () => {
  const theme = useTheme()
  return (
    <>
      <Helmet>
        <title>Icons | {theme?.companyName}</title>
      </Helmet>
      <Box
        sx={{
          flexGrow: 1,
          py: 8
        }}
      >
        <Container maxWidth='xl'>
          <Stack spacing={3}>
            <div>
              <Typography variant='h4'>Icons</Typography>
            </div>
            <div>
              <Grid container spacing={3}>
                <Grid xs={12} md={4}>
                  <Stack spacing={1}>
                    <Typography variant='h6'>Hero Icons</Typography>
                    <Typography color='text.secondary' variant='body2'>
                      We use{' '}
                      <Link
                        color='primary'
                        href='https://heroicons.com'
                        target='_blank'
                        variant='inherit' rel='noreferrer'
                      >
                        Hero Icons
                      </Link>{' '}
                      for displaying icons as we think it reflects the clean and light style of the
                      Carpatin Design System.
                    </Typography>
                  </Stack>
                </Grid>
                <Grid xs={12} md={8}>
                  <Card>
                    <Stack alignItems='center' direction='row' spacing={2} sx={{ p: 3 }}>
                      {icons.map((Icon) => (
                        <SvgIcon key={Icon.key} sx={{ color: 'neutral.600' }}>
                          {/* {icon} */}
                          <Icon />
                        </SvgIcon>
                      ))}
                    </Stack>
                  </Card>
                </Grid>
              </Grid>
            </div>
          </Stack>
        </Container>
      </Box>
    </>
  )
}

export default Page
