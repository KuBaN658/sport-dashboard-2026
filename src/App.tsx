import { useEffect, useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import {
  Activity,
  CalendarDays,
  Check,
  Database,
  Download,
  FileQuestion,
  LayoutDashboard,
  Repeat2,
  Waves,
  X,
} from 'lucide-react'
import { Overview } from '@/sections/Overview'
import { Events } from '@/sections/Events'
import { Retention } from '@/sections/Retention'
import { Wave } from '@/sections/Wave'
import { Quality } from '@/sections/Quality'
import { data, eventLabel, formatNumber, formatPercent } from '@/lib/dashboard'
import type { SectionId } from '@/lib/dashboard'

const sections = [
  { id: 'overview' as SectionId, label: 'Обзор', icon: LayoutDashboard, title: 'Спортивные мероприятия — 2026', subtitle: 'Охват, аудитория и ключевые возможности для спортивной дирекции' },
  { id: 'events' as SectionId, label: 'Мероприятия', icon: CalendarDays, title: 'Мероприятия и аудитория', subtitle: 'Сравнение охвата и состава участников по 16 событиям' },
  { id: 'retention' as SectionId, label: 'Удержание', icon: Repeat2, title: 'Повторная активность', subtitle: 'Кто возвращается и какие события образуют устойчивые связи' },
  { id: 'wave' as SectionId, label: 'Волна', icon: Waves, title: 'Вышка на одной волне', subtitle: 'Фактическая явка, конверсия по статусам и семейный формат' },
  { id: 'quality' as SectionId, label: 'Данные', icon: Database, title: 'Качество данных', subtitle: 'Ограничения анализа актуальных исходных таблиц' },
]

function getInitialSection(): SectionId {
  const hash = window.location.hash.replace('#', '') as SectionId
  return sections.some((section) => section.id === hash) ? hash : 'overview'
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>(getInitialSection)
  const [methodologyOpen, setMethodologyOpen] = useState(false)
  const [exported, setExported] = useState(false)
  const exportTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const current = sections.find((section) => section.id === activeSection) ?? sections[0]

  useEffect(() => {
    const handleHashChange = () => setActiveSection(getInitialSection())
    window.addEventListener('hashchange', handleHashChange)
    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      if (exportTimer.current) clearTimeout(exportTimer.current)
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [activeSection])

  const navigate = (section: SectionId) => {
    setActiveSection(section)
    window.location.assign(`#${section}`)
  }

  const exportCsv = () => {
    const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`
    const rows = [
      ['Мероприятие', 'Источник', 'Регистрации', 'Доля всех регистраций', 'Пришли', 'Не пришли', 'Конверсия', 'Студент или выпускник', 'Сотрудник', 'Роль неизвестна'],
      ...data.events.map((event) => {
        const roles = data.rolesByEvent.find((row) => row.event === event.event)
        const isWave = event.source === 'Таблица посещаемости'
        return [
          eventLabel(event.event),
          event.source,
          event.registrations,
          `${(event.share * 100).toFixed(1).replace('.', ',')}%`,
          isWave ? data.wave.attendance.attended : '',
          isWave ? data.wave.attendance.notAttended : '',
          isWave ? formatPercent(data.wave.attendance.attendanceRate) : '',
          roles?.studentsAlumni ?? '',
          roles?.staff ?? '',
          roles?.unknown ?? '',
        ]
      }),
    ]
    const csv = `\uFEFF${rows.map((row) => row.map(escape).join(';')).join('\r\n')}`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'sport_2026_events.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setExported(true)
    if (exportTimer.current) clearTimeout(exportTimer.current)
    exportTimer.current = setTimeout(() => setExported(false), 2800)
  }

  const navigation = (mobile = false) => (
    <nav className={mobile ? 'mobile-nav' : 'side-nav'} aria-label={mobile ? 'Мобильная навигация' : 'Основная навигация'}>
      {sections.map((section) => {
        const Icon = section.icon
        return (
          <button
            type="button"
            key={section.id}
            className={activeSection === section.id ? 'active' : ''}
            aria-current={activeSection === section.id ? 'page' : undefined}
            onClick={() => navigate(section.id)}
          >
            <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
            <span>{section.label}</span>
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Activity size={24} strokeWidth={2.2} aria-hidden="true" /></div>
          <div><strong>СПОРТ</strong><span>НИУ ВШЭ</span></div>
          <b>2026</b>
        </div>
        <div className="sidebar-label">Аналитический отчёт</div>
        {navigation()}
        <div className="sidebar-bottom">
          <button type="button" className="methodology-side" onClick={() => setMethodologyOpen(true)}>
            <FileQuestion size={19} aria-hidden="true" />
            <span>Методика и ограничения</span>
          </button>
          <div className="source-stamp">
            <span>Источники</span>
            <strong>2 таблицы · 16 событий</strong>
            <small>«Волна»: актуальная таблица посещаемости</small>
          </div>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="topbar">
          <div className="mobile-brand"><Activity size={21} aria-hidden="true" /><strong>СПОРТ · 2026</strong></div>
          <div className="topbar-context"><span>Спортивная дирекция</span><strong>{current.label}</strong></div>
          <div className="topbar-actions">
            <span className="registration-badge">Для «Волны» есть отметки явки</span>
            <button type="button" className="icon-button methodology-top" onClick={() => setMethodologyOpen(true)} aria-label="Открыть методику" title="Методика">
              <FileQuestion size={19} aria-hidden="true" />
            </button>
            <button type="button" className="export-button" onClick={exportCsv}>
              {exported ? <Check size={18} aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}
              <span>{exported ? 'CSV готов' : 'Экспорт CSV'}</span>
            </button>
          </div>
        </header>

        {navigation(true)}

        <main id="dashboard-content">
          <div className="page-header">
            <div>
              <h1>{current.title}</h1>
              <p>{current.subtitle}</p>
            </div>
            <span className="report-year">2026<span>годовой отчёт</span></span>
          </div>

          {activeSection === 'overview' && <Overview onNavigate={navigate} />}
          {activeSection === 'events' && <Events />}
          {activeSection === 'retention' && <Retention />}
          {activeSection === 'wave' && <Wave />}
          {activeSection === 'quality' && <Quality />}

          <footer className="dashboard-footer">
            <span>Отчёт спортивной дирекции · 2026</span>
            <span>{formatNumber(data.meta.totalRegistrations)} регистраций · только агрегированные данные</span>
          </footer>
        </main>
      </div>

      <Dialog.Root open={methodologyOpen} onOpenChange={setMethodologyOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay" />
          <Dialog.Content className="methodology-dialog">
            <div className="dialog-header">
              <div>
                <Dialog.Title>Методика и ограничения</Dialog.Title>
                <Dialog.Description>Как подготовлены показатели отчёта за 2026 год</Dialog.Description>
              </div>
              <Dialog.Close className="icon-button" aria-label="Закрыть методику"><X size={20} aria-hidden="true" /></Dialog.Close>
            </div>
            <div className="methodology-content">
              <section>
                <h3>Что мы измеряем</h3>
                <p>Для 15 событий основной таблицы доступны только регистрации. Для «Волны» дополнительно известно фактическое посещение: пришли {data.wave.attendance.attended} из {data.meta.waveRegistrations} ({formatPercent(data.wave.attendance.attendanceRate)}). Конверсия остальных событий не оценивается.</p>
              </section>
              <section>
                <h3>Актуальный источник и явка</h3>
                <p>Для «Волны» используется только таблица с отметками посетивших. Из {data.meta.waveSourceRows} строк удалены пустая строка и повторный заголовок. Отметки «участник» и «участник (вписан от руки на месте)» означают посещение; все остальные {data.wave.attendance.notAttended} записей относятся к зарегистрированным, но не пришедшим.</p>
              </section>
              <section>
                <h3>Роли участников</h3>
                <p>В основной таблице домен с hse и edu относится к категории «Студент или выпускник», домен с hse без edu — к сотрудникам. На «Волне» используется указанный статус; «Гость» объединён с внешними гостями, а пропуски и значения «Авито»/«ВК» показаны как «Не указан».</p>
              </section>
              <section>
                <h3>Уникальные люди и повторная активность</h3>
                <p>Повторяющиеся ФИО не удаляются из регистраций и явки. Оценка {formatNumber(data.meta.combinedUniquePeople)} уникальных участников объединяет источники по нормализованному ФИО и может содержать ошибки из-за разных записей и тёзок. Повторно активными считаются {data.activity.repeatPeople} человек: {data.activity.mainRepeatPeople} с 2+ событиями основной таблицы и ещё {data.activity.waveAddedRepeatPeople}, найденные среди регистраций «Волны».</p>
              </section>
              <section>
                <h3>Семьи и пересечение аудиторий</h3>
                <p>Пустое поле о детях не доказывает их отсутствие, а возрастные упоминания не равны числу детей. Для {data.wave.overlap.notMatched} из {formatNumber(data.meta.waveUniquePeople)} уникальных ФИО «Волны» не найдено совпадение с основной таблицей, но это не гарантирует, что все они — новая аудитория.</p>
              </section>
            </div>
            <div className="dialog-footer">
              <span>В отчёте опубликованы только агрегированные показатели.</span>
              <Dialog.Close className="primary-button">Понятно</Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <div className={`export-toast ${exported ? 'visible' : ''}`} role="status" aria-live="polite">
        <Check size={18} aria-hidden="true" /> CSV с мероприятиями, ролями и явкой выгружен
      </div>
    </div>
  )
}
