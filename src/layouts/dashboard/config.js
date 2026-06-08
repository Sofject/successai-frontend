import { SvgIcon } from '@mui/material'
import { SBSearch } from 'src/assets/sidebar/SBSearch'
import { SBEmail } from 'src/assets/sidebar/SBEmail'
import { SBSend } from 'src/assets/sidebar/SBSend'
import { SBChart } from 'src/assets/sidebar/SBChart'
import { SBInbox } from 'src/assets/sidebar/SBInbox'
import { SBOnboardingHub, SBOnboardingHubUpgrade } from 'src/assets/sidebar/SBOnboardingHub'
import TimelineIcon from '@mui/icons-material/Timeline'
import { BrandingWatermarkOutlined, PeopleOutline, Payment, ManageAccountsOutlined } from '@mui/icons-material'
import { SBEmailVerification } from 'src/assets/sidebar/SBEmailVerification'
import Diversity3OutlinedIcon from '@mui/icons-material/Diversity3Outlined'
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined'
import DynamicFormOutlinedIcon from '@mui/icons-material/DynamicFormOutlined'

export const items = [
  {
    id: 'Lead Finder',
    href: '/leadFinder',
    icon: (color) => (
      <SvgIcon sx={{ fontSize: '1.25rem' }}>
        <SBSearch color={color} />
      </SvgIcon>
    ),
    label: 'Lead Finder'
  },
  {
    id: 'Lists',
    href: '/lists',
    icon: (color) => (
      <SvgIcon sx={{ fontSize: '1.25rem' }}>
        <DynamicFormOutlinedIcon color={color} />
      </SvgIcon>
    ),
    label: 'Lists'
  },
  {
    id: 'Accounts',
    href: '/accounts',
    icon: (color) => (
      <SvgIcon sx={{ fontSize: '1.25rem' }}>
        <SBEmail color={color} />
      </SvgIcon>
    ),
    label: 'Accounts'
  },
  {
    id: 'Campaigns',
    href: '/campaigns',
    icon: (color) => (
      <SvgIcon sx={{ fontSize: '1.25rem' }}>
        <SBSend color={color} />
      </SvgIcon>
    ),
    label: 'Campaigns'
  },
  {
    id: 'Analytics',
    href: '/analytics',
    icon: (color) => (
      <SvgIcon sx={{ fontSize: '1.25rem' }}>
        <SBChart color={color} />
      </SvgIcon>
    ),
    label: 'Analytics'
  },
  {
    id: 'InboxHub',
    href: '/inboxhub',
    icon: (color) => (
      <SvgIcon sx={{ fontSize: '1.25rem' }}>
        <SBInbox color={color} />
      </SvgIcon>
    ),
    label: 'InboxHub'
  },
  {
    id: 'dealPipeline',
    href: '/dealPipeline',
    icon: (color) => (
      <SvgIcon sx={{ fontSize: '1.25rem' }}>
        <TimelineIcon />
      </SvgIcon>
    ),
    label: 'Deal Pipeline'
  },
  {
    id: 'Partner/White Label',
    href: '#',
    icon: (color) => (
      <SvgIcon sx={{ fontSize: '1.25rem' }}>
        <PeopleOutline color={color} />
      </SvgIcon>
    ),
    label: 'Partner/White Label',
    subItems: [
      {
        id: 'Manage Users',
        href: 'manage-users',
        label: 'Manage Users',
        icon: (color) => (
          <SvgIcon sx={{ fontSize: '1.25rem' }}>
            <ManageAccountsOutlined color={color} />
          </SvgIcon>
        )
      },
      {
        id: 'Branding & Configuration',
        href: 'branding-configuration',
        label: 'Branding & Configuration',
        icon: (color) => (
          <SvgIcon sx={{ fontSize: '1.25rem' }}>
            <BrandingWatermarkOutlined color={color} />
          </SvgIcon>
        )
      },
      {
        id: 'plans',
        href: 'plans',
        label: 'Plans',
        icon: (color) => (
          <SvgIcon sx={{ fontSize: '1.25rem' }}>
            <Payment color={color} />
          </SvgIcon>
        )
      },
      {
        id: 'Team Management',
        href: 'team-management',
        label: 'Team Management ',
        icon: (color) => (
          <SvgIcon sx={{ fontSize: '1.25rem' }}>
            <Diversity3OutlinedIcon color={color} />
          </SvgIcon>
        )
      }
    ]
  }
]

export const OnboardingHub = {
  icon: (active, color, size) => (
    <SvgIcon sx={{ fontSize: '1.25rem' }}>
      <SBOnboardingHub color={color} size={size} />
    </SvgIcon>
  ),
  label: 'Onboarding Hub'
}

export const OnboardingHubUpgrade = {
  icon: (color) => (
    <SvgIcon sx={{ fontSize: '1.25rem' }}>
      <SBOnboardingHubUpgrade color={color} />
    </SvgIcon>
  ),
  label: 'Onboarding Hub'
}
