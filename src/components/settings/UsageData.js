import PersonIcon from '@mui/icons-material/Person'
import InsightsIcon from '@mui/icons-material/Insights'
import EditIcon from '@mui/icons-material/Edit'
import VerifiedIcon from '@mui/icons-material/Verified'
import MailIcon from '@mui/icons-material/Mail'
import EmailIcon from '@mui/icons-material/Email'
import { config } from 'src/config'
export const data = [
  {
    title: 'Active Contacts',
    usage: 1222,
    total: 500000,
    progress: (1222 / 500000) * 100,
    icon: PersonIcon
  },
  {
    title: 'Lead Finder Usage Overview',
    usage: 988999,
    total: 1000000,
    progress: (988999 / 1000000) * 100,
    icon: InsightsIcon
  },
  {
    title: 'AI Writer Credits',
    usage: 30000,
    total: 60000,
    progress: (30000 / 60000) * 100,
    icon: EditIcon // Add related icon
  },
  {
    title: 'Email Verification Credits',
    usage: 10,
    total: 500,
    progress: (10 / 500) * 100,
    icon: VerifiedIcon // Add related icon
  },
  {
    title: 'Email Export Credits (per day)',
    usage: 100000,
    total: 100000,
    progress: 100,
    icon: MailIcon // Add related icon
  },
  {
    title: 'Emails per Month',
    usage: 1000000,
    total: 2000000,
    progress: (1000000 / 2000000) * 100,
    icon: EmailIcon // Add related icon
  }
]

export const addOns = [
  {
    id: 'dfyAccounts',
    title: 'DFY (Done-for-you) Accounts Setup',
    description: 'Start instantly with pre-configured accounts and save ',
    price: '$3 / Gsuite Account + $12 / Domain',
    buttonText: 'Buy',
    comingSoon: false,
    image: '/assets/SettingsImages/dfy.png'
  },
  {
    id: 'leadFinder',
    title: 'Lead Credits',
    description: 'Enhance lead generation with Lead credits.',
    price: 'contact sales',
    buttonText: 'Buy',
    comingSoon: false,
    image: '/assets/SuccessAiApiFrame.jpg',
    priceIdMonthly: config.LEAD_FINDER_MONTHLY_CREDITS_PRICE_ID,
    priceIdAnnual: config.LEAD_FINDER__YEARLY_CREDITS_PRICE_ID
  },
  {
    id: 'emailVerification',
    title: 'Email Verification Credits',
    description: 'Verify email addresses for accuracy and deliverability.',
    price: '$5 per 2,500',
    buttonText: 'Buy',
    comingSoon: false,
    image: '/assets/SettingsImages/email-verification.png',
    priceIdMonthly: config.EMAIL_MONTHLY_VERIFICATION_CREDITS_PRICE_ID,
    priceIdAnnual: config.EMAIL_YEARLY_VERIFICATION_CREDITS_PRICE_ID
  },
  {
    id: 'aiWriter',
    title: 'AI Writer Credits',
    description: 'Generate personalized messages and emails using AI.',
    price: '$25 per 2,500',
    buttonText: 'Buy',
    comingSoon: false,
    image: '/assets/SettingsImages/ai-writer.png',
    priceIdMonthly: config.AI_WRITE_MONTHLY_CREDITS_PRICE_ID,
    priceIdAnnual: config.AI_WRITE_YEARLY_CREDITS_PRICE_ID
  },
  {
    id: 'workspace',
    title: 'Workspace',
    description: 'Optimize your workflow with extra workspace accounts',
    price: 'price depends on the workspace plan',
    buttonText: 'Buy',
    comingSoon: false,
    image: '/assets/workspace.png',
    planName: ['-Select-', 'Starter', 'Growth', 'Infinity'],
    monthlypirce: [59, 99, 149],
    yearlyPrice: [35, 59, 89],
    priceIdMonthly: [
      null,
      config.SENDING_WARMUP_MONTHLY_GROWTH_PRICE_ID,
      config.SENDING_WARMUP_MONTHLY_SKYROCKET_PRICE_ID,
      config.SENDING_WARMUP_MONTHLY_SCALE_PRICE_ID
    ],
    priceIdAnnual: [
      null,
      config.SENDING_WARMUP_YEARLY_GROWTH_PRICE_ID,
      config.SENDING_WARMUP_YEARLY_SKYROCKET_PRICE_ID,
      config.SENDING_WARMUP_YEARLY_SCALE_PRICE_ID
    ]
  },
  {
    id: 'additionalLinkedin',
    title: 'Connecting additional Linkedin accounts',
    description: 'Seamlessly add extra LinkedIn accounts with ease.',
    price: '$20 / Account',
    buttonText: 'Buy',
    comingSoon: false,
    image: '/assets/CALA.jpg',
    priceIdMonthly: config.LINKEDIN_ACCOUNT_PRICE_ID,
    priceIdAnnual: config.YEARLY_LINKEDIN_ACCOUNT_PRICE_ID
  },
  {
    id: 'mailboxes',
    title: 'Addition Mailbox',
    description: 'Seamlessly add extra mailboxes for enhanced outreach.',
    price: '$2 / Mailbox',
    buttonText: 'Buy',
    comingSoon: false,
    image: '/assets/WVI.png',
    priceIdMonthly: config.MAILBOX_MONTHLY_ACCOUNT_PRICE_ID,
    priceIdAnnual: config.MAILBOX_YEARLY_ACCOUNT_PRICE_ID
  },
  {
    id: 'additionalWhatsapp',
    title: 'Connecting additional Whatsapp accounts',
    description: 'Quickly add and manage multiple WhatsApp accounts.',
    price: '',
    buttonText: 'Coming Soon',
    comingSoon: true,
    image: '/assets/CAWA.jpg'
  },
  {
    id: 'sms',
    title: 'SMS',
    description: 'Effortlessly send messages with additional SMS capacity.',
    price: '',
    buttonText: 'Coming Soon',
    comingSoon: true,
    image: '/assets/SettingsImages/sms.png'
  },
]

export const customAddOns = [
  {
    id: 'leadFinder',
    title: 'Lead Finder Credits',
    category: 'add-ons',
    description: 'Additional credits for finding and qualifying potential leads',
    price: '$20/1K leads',
    buttonText: 'Buy',
    comingSoon: false,
    priceId: { monthly: config.LEAD_FINDER_MONTHLY_CREDITS_PRICE_ID, yearly: config.LEAD_FINDER_YEARLY_CREDITS_PRICE_ID},
    image: '/assets/SettingsImages/workspace.svg'
  },
  {
    id: 'aiWriter',
    title: 'AI Writer Credits',
    category: 'add-ons',
    description: 'Additional credits for AI-powered content generation',
    price: '$25/2.5K credits',
    buttonText: 'Buy',
    comingSoon: false,
    priceId: { monthly: config.AI_WRITE_MONTHLY_CREDITS_PRICE_ID, yearly: config.AI_WRITE_YEARLY_CREDITS_PRICE_ID},
    image: '/assets/SettingsImages/workspace.svg'
  },
  {
    id: 'emailVerification',
    category: 'add-ons',
    title: 'Email Verification',
    description: '$5 per 2,500',
    price: '$5 per 2,500',
    buttonText: 'Buy',
    comingSoon: false,
    priceId: { monthly: config.EMAIL_MONTHLY_VERIFICATION_CREDITS_PRICE_ID, yearly: config.EMAIL_YEARLY_VERIFICATION_CREDITS_PRICE_ID},
    image: '/assets/SettingsImages/workspace.svg'
  },
  {
    id : 'mailbox',
    category: 'add-ons',
    title: 'Mailbox',
    description: 'Add additional credits to your account',
    price: '$2 per 1',
    buttonText: 'Buy',
    comingSoon: false,
    priceId: { monthly: config.MAILBOX_MONTHLY_ACCOUNT_PRICE_ID, yearly: config.MAILBOX_YEARLY_ACCOUNT_PRICE_ID},
    image: '/assets/SettingsImages/workspace.svg'
  }
]
