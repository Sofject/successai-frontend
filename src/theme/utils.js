import { blue, green, indigo, purple, userThemeColor } from './colors'

export const getPrimary = (preset) => {
  switch (preset) {
    case 'blue':
      return blue
    case 'green':
      return green
    case 'indigo':
      return indigo
    case 'purple':
      return purple
    case 'userThemeColor':
      return userThemeColor
    default:
      return indigo
  }
}
