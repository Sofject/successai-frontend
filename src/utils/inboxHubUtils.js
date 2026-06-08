import { jsx } from 'slate-hyperscript'
import { Text } from 'slate'

export const deserialize = (el, markAttributes = {}) => {
  if (el.nodeType === window.Node.TEXT_NODE) {
    return jsx('text', markAttributes, el.textContent)
  } else if (el.nodeType !== window.Node.ELEMENT_NODE) {
    return null
  }

  const nodeAttributes = { ...markAttributes }

  switch (el.nodeName.toUpperCase()) {
    case 'STRONG':
      nodeAttributes.bold = true
      break
    case 'EM':
      nodeAttributes.italic = true
      break
    case 'U':
      nodeAttributes.underline = true
      break
    case 'S':
      nodeAttributes.strikethrough = true
      break
    case 'SUP':
      nodeAttributes.superscript = true
      break
    case 'SUB':
      nodeAttributes.subscript = true
      break
    case 'SPAN':{
      const style = el.style
      if (style.color === 'rgb(218, 43, 43)') nodeAttributes.textcolor = true
      if (style.backgroundColor === 'rgb(146, 255, 182)') nodeAttributes.highlight = true
      break
    }
  }

  const children = Array.from(el.childNodes)
    .map((node) => deserialize(node, nodeAttributes))
    .flat()
    .filter(Boolean)

  if (children.length === 0) {
    children.push(jsx('text', nodeAttributes, ''))
  }

  switch (el.nodeName.toUpperCase()) {
    case 'BODY':
      return jsx('fragment', {}, children)
    case 'BR':
      return '\n'
    case 'BLOCKQUOTE':
      return jsx('element', { type: 'quote' }, children)
    case 'P':
      return jsx('element', { type: 'paragraph' }, children)
    case 'A':
      return jsx('element', { type: 'link', url: el.getAttribute('href') }, children)
    case 'IMG':
      return jsx('element', { type: 'image', url: el.getAttribute('src') }, [])
    default:
      return jsx('element', { type: 'paragraph' }, children)
  }
}
export function serialize (node) {
  if (Text.isText(node)) {
    let text = node.text.replace(/\n/g, '<br>')
    const styleAttrs = []

    if (node.textcolor) styleAttrs.push('color: rgb(218, 43, 43)')
    if (node.highlight) styleAttrs.push('background-color: rgb(146, 255, 182)')

    if (node.bold) text = `<strong>${text}</strong>`
    if (node.italic) text = `<em>${text}</em>`
    if (node.underline) text = `<u>${text}</u>`

    if (styleAttrs.length > 0) {
      return `<span style="${styleAttrs.join('; ')}">${text}</span>`
    }

    return text
  }

  const children = node.children.map(n => serialize(n)).join('')

  switch (node.type) {
    case 'paragraph': {
      const styles = []

      if (node.align) styles.push(`text-align: ${node.align}`)
      styles.push('white-space: pre-wrap')
      styles.push('line-height: 1.5')
      styles.push('margin: 0 0 12px')

      return `<p style="${styles.join(';')}">${children}</p>`
    }

    case 'heading-one':
      return `<h1>${children}</h1>`

    case 'heading-two':
      return `<h2>${children}</h2>`

    case 'list-item':
      return `<li>${children}</li>`

    case 'numbered-list':
      return `<ol>${children}</ol>`

    case 'bulleted-list':
      return `<ul>${children}</ul>`
    case 'link':
      return `<a href="${node.url}">${children}</a>`
    case 'image':
      return `<img src="${node.url}" alt="" style="max-width:100%; border-radius:6px;" />`
    default:
      return `<div>${children}</div>`
  }
}

function stringToColor (string) {
  let hash = 0
  let i

  for (i = 0; i < string.length; i += 1) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash)
  }

  let color = '#'

  for (i = 0; i < 3; i += 1) {
    const value = (hash >> (i * 8)) & 0xff
    color += `00${value.toString(16)}`.slice(-2)
  }
  return color
}

export function stringAvatar (name, size = 30, firstLetterOnly = false) {
  const safeName = name || '?'

  const getInitials = () => {
    if (firstLetterOnly) {
      return safeName.charAt(0)
    }

    const parts = safeName.split(' ').filter(Boolean)
    if (parts.length >= 2) {
      return parts[0].charAt(0) + parts[1].charAt(0)
    }
    return parts[0]?.charAt(0) || '?'
  }

  return {
    sx: {
      bgcolor: stringToColor(safeName),
      color: '#fff',
      height: `${size}px`,
      width: `${size}px`,
      mr: 1,
      fontSize: `${size * 0.4}px`
    },
    children: getInitials().toUpperCase()
  }
}
