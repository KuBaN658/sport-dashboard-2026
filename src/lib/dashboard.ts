import rawData from '@/data/dashboardData.json'

export const data = rawData

export function attendanceEvent(name: string) {
  return [data.runningMeeting, data.yoga].find((item) => item.event === name)
}

export const colors = {
  blue: '#005BBB',
  lightBlue: '#56A0D3',
  paleBlue: '#B9D8EE',
  orange: '#F28E2B',
  green: '#3C8D73',
  red: '#D9534F',
  grey: '#AAB4C0',
  ink: '#142B3A',
  grid: '#E5EBF0',
}

export const statusColors: Record<string, string> = {
  Студент: colors.blue,
  Выпускник: colors.lightBlue,
  Лицеист: colors.green,
  Сотрудник: colors.orange,
  Неизвестно: colors.grey,
  Другие: colors.grey,
  'Внешний гость': colors.green,
  'Не указан': colors.grey,
}

export const roleColors: Record<string, string> = {
  'Студент или выпускник': colors.blue,
  Сотрудник: colors.orange,
  Неизвестно: colors.grey,
}

const eventLabels: Record<string, string> = {
  'Марстер-класс плаванье': 'Мастер-класс по плаванию',
  'Мастер-класс танцы': 'Мастер-класс по танцам',
  'Музей спорта март': 'Музей спорта — март',
  'Спортивный понедельник март': 'Спортивный понедельник — март',
}

export function eventLabel(value: string) {
  return eventLabels[value] ?? value
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('ru-RU').format(value)
}

export function formatPercent(value: number, digits = 1) {
  return `${(value * 100).toFixed(digits).replace('.', ',')}%`
}

export type SectionId = 'overview' | 'events' | 'retention' | 'wave' | 'running-meeting' | 'yoga' | 'quality'
export type EventRow = (typeof data.events)[number]
export type RoleRow = (typeof data.rolesByEvent)[number]
export type BarItem = { label: string; value: number; detail?: string; color?: string }
