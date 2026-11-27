import rawData from '@/data/dashboardData.json'

export const data = rawData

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
  Сотрудник: colors.orange,
  'Внешний гость': colors.green,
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

const channelLabels: Record<string, string> = {
  'Меня позвал сотрудник НИУ ВШЭ': 'Пригласил сотрудник',
  'Меня позвал студент НИУ ВШЭ': 'Пригласил студент',
  'Меня позвал выпускник НИУ ВШЭ': 'Пригласил выпускник',
  'Рассылка по корпоративной почте': 'Корпоративная рассылка',
  'Телеграм-канал «Вышка для своих»': 'Telegram «Вышка для своих»',
  'Соцсети сообщества выпускников ВШЭ Alumni': 'Соцсети HSE Alumni',
  'Телеграм канал «Спортивная Вышка»': 'Telegram «Спортивная Вышка»',
  'Канал «Афиша Вышки»': '«Афиша Вышки»',
}

export function eventLabel(value: string) {
  return eventLabels[value] ?? value
}

export function channelLabel(value: string) {
  return channelLabels[value] ?? value
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('ru-RU').format(value)
}

export function formatPercent(value: number, digits = 1) {
  return `${(value * 100).toFixed(digits).replace('.', ',')}%`
}

export function formatShortDate(value: string) {
  return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' }).format(
    new Date(`${value}T12:00:00`),
  )
}

export function formatLongDate(value: string) {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(
    new Date(`${value}T12:00:00`),
  )
}

export type SectionId = 'overview' | 'events' | 'retention' | 'wave' | 'quality'
export type EventRow = (typeof data.events)[number]
export type RoleRow = (typeof data.rolesByEvent)[number]
export type BarItem = { label: string; value: number; detail?: string; color?: string }
