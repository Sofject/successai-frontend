// Helper function to capitalize the first letter
export const capitalizeFirstLetter = (string) => {
  if (!string) return ''
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase()
}

// Helper function to replace underscore with space and capitalize all letters
export const removeUnderscoreAndCapitalize = (string) => {
  if (!string) return ''
  return string.replace(/_/g, ' ').toUpperCase()
}

// Function to calculate tiered price based on credits and tiers
export function calcTieredPrice (credits, tiers, period = 'monthly') {
  const total = credits * (period === 'yearly' ? 12 : 1)
  const tier = tiers.find(t => total <= t.cap) || tiers.at(-1)
  const rate = tier.price / tier.cap
  return +(total * rate).toFixed(2)
}

// Client-side pagination helper
export const getPaginatedData = (data, page, limit) => {
  const startIndex = (page - 1) * limit
  const endIndex = startIndex + limit
  return data.slice(startIndex, endIndex)
}
