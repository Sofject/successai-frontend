const OPTIONAL_WHITESPACE = '\\s*'
const PLACEHOLDER_NAME_REGEX = /{{\s*([^{}]+)\s*}}/

const toArray = (value) => (Array.isArray(value) ? value : [])

const extractPlaceholderName = (value = '') => {
  if (typeof value !== 'string') {
    return null
  }

  const match = value.match(PLACEHOLDER_NAME_REGEX)
  return match ? match[1].trim() : null
}

const buildNameMap = (values = []) =>
  values.reduce((map, value) => {
    const name = extractPlaceholderName(value)
    if (!name) {
      return map
    }
    const normalized = name.trim().toLowerCase()
    map[normalized] = value
    return map
  }, {})

const getByIndex = (values = [], index) => {
  const numericIndex = Number(index)
  if (Number.isNaN(numericIndex)) {
    return undefined
  }
  return values[numericIndex]
}

const getByName = (map = {}, key = '') => {
  if (!key || typeof key !== 'string') {
    return undefined
  }

  const trimmed = key.trim()
  const normalized =
    trimmed.charAt(0).toLowerCase() + trimmed.slice(1).toLowerCase()

  return map[normalized] || map[trimmed.toLowerCase()]
}

const wrapWithDoubleCurly = (value) => `{{${value}}}`

const isWithinDoubleCurly = (fullString, offset, matchLength) => {
  const before = fullString[offset - 1]
  const secondBefore = fullString[offset - 2]
  const after = fullString[offset + matchLength]
  const secondAfter = fullString[offset + matchLength + 1]

  return (
    (before === '{' && secondBefore === '{') ||
    (after === '}' && secondAfter === '}')
  )
}

const replaceCollectionPlaceholders = (
  content,
  prefix,
  values,
  nameMap
) => {
  if (!values.length) {
    return content
  }

  let updated = content

  const curlyIndexPattern = new RegExp(
    `{{${OPTIONAL_WHITESPACE}${prefix}${OPTIONAL_WHITESPACE}\\[${OPTIONAL_WHITESPACE}(\\d+)${OPTIONAL_WHITESPACE}\\]${OPTIONAL_WHITESPACE}}}`,
    'gi'
  )

  updated = updated.replace(curlyIndexPattern, (match, index) => {
    const replacement = getByIndex(values, index)
    return replacement || match
  })

  const curlyNamePattern = new RegExp(
    `{{${OPTIONAL_WHITESPACE}${prefix}${OPTIONAL_WHITESPACE}(?:\\.${OPTIONAL_WHITESPACE}|\\[${OPTIONAL_WHITESPACE})([a-zA-Z0-9_]+)${OPTIONAL_WHITESPACE}\\]?${OPTIONAL_WHITESPACE}}}`,
    'gi'
  )

  updated = updated.replace(curlyNamePattern, (match, key) => {
    const replacement = getByName(nameMap, key)
    if (replacement) {
      return replacement
    }
    const trimmedKey = key.trim()
    const normalized =
      trimmedKey.charAt(0).toLowerCase() + trimmedKey.slice(1)
    return wrapWithDoubleCurly(normalized)
  })

  const plainIndexPattern = new RegExp(
    `${prefix}${OPTIONAL_WHITESPACE}\\[${OPTIONAL_WHITESPACE}(\\d+)${OPTIONAL_WHITESPACE}\\]`,
    'gi'
  )

  updated = updated.replace(
    plainIndexPattern,
    (match, index, offset, fullString) => {
      if (isWithinDoubleCurly(fullString, offset, match.length)) {
        return match
      }

      const replacement = getByIndex(values, index)
      return replacement || match
    }
  )

  const plainDotPattern = new RegExp(
    `${prefix}${OPTIONAL_WHITESPACE}\\.${OPTIONAL_WHITESPACE}([a-zA-Z0-9_]+)`,
    'gi'
  )

  updated = updated.replace(
    plainDotPattern,
    (match, key, offset, fullString) => {
      if (isWithinDoubleCurly(fullString, offset, match.length)) {
        return match
      }

      const replacement = getByName(nameMap, key)
      if (replacement) {
        return replacement
      }

      const trimmedKey = key.trim()
      const normalized =
        trimmedKey.charAt(0).toLowerCase() + trimmedKey.slice(1)
      return wrapWithDoubleCurly(normalized)
    }
  )

  return updated
}

export const normalizePlaceholders = (
  content,
  { variables = [], senderVariables = [] } = {}
) => {
  if (typeof content !== 'string' || !content.length) {
    return content
  }

  const variableValues = toArray(variables).filter(Boolean)
  const senderValues = toArray(senderVariables).filter(Boolean)

  const variableNameMap = buildNameMap(variableValues)
  const senderNameMap = buildNameMap(senderValues)

  let updatedContent = content

  updatedContent = replaceCollectionPlaceholders(
    updatedContent,
    'variables',
    variableValues,
    variableNameMap
  )

  updatedContent = replaceCollectionPlaceholders(
    updatedContent,
    'senderVariables',
    senderValues,
    senderNameMap
  )

  return updatedContent
}

export default normalizePlaceholders
