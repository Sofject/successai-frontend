import { config } from '@config'

export const TIERS_EMAIL_VERIFICATION = [
  { cap: 10000, price: 10000 * 0.00200 },
  { cap: 25000, price: 25000 * 0.00190 },
  { cap: 50000, price: 50000 * 0.00180 },
  { cap: 100000, price: 100000 * 0.00170 },
  { cap: 250000, price: 250000 * 0.00160 },
  { cap: 500000, price: 500000 * 0.00150 },
  { cap: 750000, price: 750000 * 0.00130 },
  { cap: 1000000, price: 1000000 * 0.00100 }
]

export const TIERS_LEAD_FINDER = [
  { cap: 5000, price: 5000 * 0.00400 },
  { cap: 10000, price: 10000 * 0.00380 },
  { cap: 25000, price: 25000 * 0.00361 },
  { cap: 50000, price: 50000 * 0.00343 },
  { cap: 100000, price: 100000 * 0.00326 },
  { cap: 250000, price: 250000 * 0.00310 },
  { cap: 500000, price: 500000 * 0.00294 },
  { cap: 1000000, price: 1000000 * 0.00279 }
]

export const TIERS_AI_WRITER = [
  { cap: 1000, price: 2500 * 0.01000 },
  { cap: 2000, price: 2500 * 0.00950 },
  { cap: 5000, price: 5000 * 0.00903 },
  { cap: 10000, price: 10000 * 0.00857 },
  { cap: 25000, price: 25000 * 0.00815 },
  { cap: 50000, price: 50000 * 0.00774 },
  { cap: 100000, price: 100000 * 0.00735 },
  { cap: 250000, price: 250000 * 0.00698 }
]

export const STEP_TYPES = {
  EMAIL_SCRATCH: 'email.scratch',
  LINKEDIN_INVITE: 'linkedin.connect',
  LINKEDIN_MESSAGE: 'linkedin.message',
  LINKEDIN_INMAIL: 'linkedin.inmail'
}

export const planNames = {
  [config.SENDING_WARMUP_MONTHLY_GROWTH_PRICE_ID]: 'starter',
  [config.SENDING_WARMUP_YEARLY_GROWTH_PRICE_ID]: 'starter-yearly',
  [config.SENDING_WARMUP_MONTHLY_SKYROCKET_PRICE_ID]: 'growth',
  [config.SENDING_WARMUP_YEARLY_SKYROCKET_PRICE_ID]: 'growth-yearly',
  [config.SENDING_WARMUP_MONTHLY_SCALE_PRICE_ID]: 'infinity',
  [config.SENDING_WARMUP_YEARLY_SCALE_PRICE_ID]: 'infinity-yearly',
  [config.LEADS_MONTHLY_GROWTH_PRICE_ID]: 'growth',
  [config.LEADS_YEARLY_GROWTH_PRICE_ID]: 'growth-yearly',
  [config.LEADS_MONTHLY_SKYROCKET_PRICE_ID]: 'growth',
  [config.LEADS_YEARLY_SKYROCKET_PRICE_ID]: 'growth-yearly',
  [config.LEADS_MONTHLY_SCALE_PRICE_ID]: 'infinity',
  [config.LEADS_YEARLY_SCALE_PRICE_ID]: 'infinity-yearly',
  [config.LEAD_MONTHLY_STARTER]: 'starter',
  [config.LEAD_YEARLY_STARTER]: 'starter-yearly',
  [config.LEAD_MONTHLY_INFINITY]: 'infinity',
  [config.LEAD_YEARLY_INFINITY]: 'infinity-yearly'
}

export const skillsArray = [
  'departments',
  'education campus',
  'education major',
  'education specialization',
  'employment history description',
  'employement history start date',
  'employment history title',
  'languages',
  'title'
]
