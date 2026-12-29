import { useMemo, useState } from 'react'
import { MailWarning, Search, UsersRound } from 'lucide-react'
import { Insight, Panel, SegmentControl } from '@/components/DashboardUI'
import { attendanceEvent, colors, data, eventLabel, formatNumber, formatPercent, statusColors } from '@/lib/dashboard'

type SortMode = 'registrations-desc' | 'registrations-asc' | 'name'

export function Events() {
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('all')
  const [sort, setSort] = useState<SortMode>('registrations-desc')
  const [selectedName, setSelectedName] = useState('Настольный теннис')

  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru')
    const filtered = data.events.filter((event) => {
      const matchesQuery = eventLabel(event.event).toLocaleLowerCase('ru').includes(normalizedQuery)
      const matchesSource = source === 'all'
        || (source === 'main' && event.source === 'Основная таблица')
        || (source === 'wave' && event.source === 'Таблица посещаемости')
        || (source === 'yoga' && event.event === data.yoga.event)
        || (source === 'running-meeting' && event.event === data.runningMeeting.event)
      return matchesQuery && matchesSource
    })
    return filtered.sort((a, b) => {
      if (sort === 'name') return eventLabel(a.event).localeCompare(eventLabel(b.event), 'ru')
      const direction = sort === 'registrations-desc' ? -1 : 1
      return (a.registrations - b.registrations) * direction
    })
  }, [query, source, sort])

  const selected = data.events.find((event) => event.event === selectedName) ?? data.events[0]
  const selectedRole = data.rolesByEvent.find((role) => role.event === selected.event)
  const selectedMissing = data.quality.missingEmailByEvent.find((row) => row.event === selected.event)
  const isWave = selected.source === 'Таблица посещаемости'
  const meeting = attendanceEvent(selected.event)
  const compositionTotal = meeting?.attendance.attended ?? selected.registrations
  const composition = selectedRole
    ? [
        { label: 'Студент или выпускник', value: selectedRole.studentsAlumni, color: colors.blue },
        { label: 'Сотрудник', value: selectedRole.staff, color: colors.orange },
        { label: 'Неизвестно', value: selectedRole.unknown, color: colors.grey },
      ]
    : (meeting?.statuses ?? data.wave.statuses).map((row) => ({
        label: row.status,
        value: meeting ? row.attended : row.registered,
        color: statusColors[row.status],
      }))

  const resetFilters = () => {
    setQuery('')
    setSource('all')
  }

  return (
    <div className="page-stack">
      <div className="events-workspace">
        <Panel
          title="Реестр мероприятий"
          subtitle={`${filteredEvents.length} из ${data.events.length} событий · нажмите на название для деталей`}
          className="events-table-panel"
          action={
            <SegmentControl
              label="Фильтр источника"
              value={source}
              onChange={(value) => {
                setSource(value)
                if (value === 'yoga') setSelectedName(data.yoga.event)
                if (value === 'running-meeting') setSelectedName(data.runningMeeting.event)
              }}
              options={[
                { value: 'all', label: 'Все' },
                { value: 'main', label: 'Основная таблица' },
                { value: 'wave', label: 'Волна' },
                { value: 'yoga', label: 'Йога' },
                { value: 'running-meeting', label: 'Встреча бегового клуба' },
              ]}
            />
          }
        >
          <div className="table-toolbar">
            <label className="search-field">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Поиск мероприятия</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Найти мероприятие"
                type="search"
              />
            </label>
            <label className="sort-field">
              <span>Сортировка</span>
              <select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}>
                <option value="registrations-desc">Сначала крупные</option>
                <option value="registrations-asc">Сначала небольшие</option>
                <option value="name">По названию</option>
              </select>
            </label>
          </div>

          {filteredEvents.length > 0 ? (
            <div className="table-scroll">
              <table className="data-table events-table">
                <thead>
                  <tr>
                    <th>Мероприятие</th>
                    <th>Регистрации</th>
                    <th>Доля</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((event) => (
                    <tr key={event.event} className={selected.event === event.event ? 'selected-row' : ''}>
                      <td>
                        <button type="button" onClick={() => setSelectedName(event.event)} aria-pressed={selected.event === event.event}>
                          <i className={event.source === 'Таблица посещаемости' ? 'event-dot wave' : 'event-dot'} />
                          {eventLabel(event.event)}
                        </button>
                      </td>
                      <td>
                        <strong>{formatNumber(event.registrations)}</strong>
                        <span className="mini-track" aria-hidden="true">
                          <i style={{ width: `${Math.max(event.registrations / data.meta.waveRegistrations * 100, 1)}%` }} />
                        </span>
                      </td>
                      <td>{formatPercent(event.share)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <Search size={28} aria-hidden="true" />
              <h3>Ничего не найдено</h3>
              <p>Измените запрос или сбросьте фильтр источника.</p>
              <button type="button" className="secondary-button" onClick={resetFilters}>Сбросить фильтры</button>
            </div>
          )}
        </Panel>

        <Panel title={meeting ? 'Роли пришедших' : 'Состав участников'} subtitle={meeting === data.yoga ? 'Доли от всех посетителей занятия' : meeting ? 'У одного человека может быть несколько ролей' : 'Выбранное мероприятие'} className="event-detail-panel">
          <div className="selected-event-heading">
            <span>{selected.source}</span>
            <h3>{eventLabel(selected.event)}</h3>
            <div>
              <strong>{formatNumber(selected.registrations)}</strong>
              <span>регистраций</span>
            </div>
          </div>

          {!meeting && <div className="composition-bar" aria-label="Структура участников">
            {composition.map((item) => (
              <span
                key={item.label}
                style={{ width: `${item.value / compositionTotal * 100}%`, backgroundColor: item.color }}
                title={`${item.label}: ${item.value}`}
              />
            ))}
          </div>}
          <div className="composition-legend">
            {composition.map((item) => (
              <div key={item.label}>
                <i style={{ backgroundColor: item.color }} />
                <span>{item.label}</span>
                <strong>{formatNumber(item.value)}</strong>
                <small>{formatPercent(item.value / compositionTotal)}</small>
              </div>
            ))}
          </div>

          {isWave && (
            <div className="quality-note">
              <UsersRound size={19} aria-hidden="true" />
              <div>
                <strong>Пришли: {data.wave.attendance.attended} из {selected.registrations}</strong>
                <span>{formatPercent(data.wave.attendance.attendanceRate)} регистраций · не пришли {data.wave.attendance.notAttended}</span>
              </div>
            </div>
          )}

          {meeting && (
            <div className="quality-note">
              <UsersRound size={19} aria-hidden="true" />
              <div>
                <strong>Пришли всего {meeting.attendance.attended}</strong>
                <span>{meeting.attendance.registeredAttended} по регистрации и {meeting.attendance.walkIns} без неё</span>
              </div>
            </div>
          )}

          {!isWave && selectedMissing && (
            <div className={selectedMissing.share > 0.5 ? 'quality-note warning' : 'quality-note'}>
              <MailWarning size={19} aria-hidden="true" />
              <div>
                <strong>Без почты: {selectedMissing.missing} из {selectedMissing.total}</strong>
                <span>{formatPercent(selectedMissing.share)} регистраций события</span>
              </div>
            </div>
          )}

          {!meeting && <Insight label="Как читать" tone={selected.event === 'Московский марафон' || selected.event === 'Плавательный фестиваль' ? 'orange' : 'blue'}>
            {isWave ? (
              <>Статусы участники выбрали сами. Событие объединяет студентов, сотрудников, выпускников и внешних гостей.</>
            ) : selected.event === 'Настольный теннис' ? (
              <><strong>138 из 154 участников (89,6%)</strong> относятся к студенческой и выпускнической аудитории — сильный студенческий формат.</>
            ) : selected.event === 'Мастер-класс танцы' ? (
              <>Сотрудники составляют <strong>11 из 13 участников (84,6%)</strong>. Выборка небольшая, но целевая аудитория явно другая.</>
            ) : selected.event === 'Московский марафон' ? (
              <>Роль неизвестна у <strong>49 из 66 участников (74,2%)</strong>. Структуру аудитории стоит интерпретировать осторожно.</>
            ) : selectedRole ? (
              <>Роль определена у <strong>{formatPercent(1 - selectedRole.unknown / selectedRole.total)}</strong> участников. В основной таблице роли выводятся по домену почты.</>
            ) : null}
          </Insight>}
        </Panel>
      </div>

      <Insight label="Методика" tone="neutral">
        <UsersRound size={19} aria-hidden="true" /> В основной таблице студенты и выпускники объединены: домен <strong>edu.hse.ru</strong> не позволяет их различить. На «Волне» используется самостоятельно выбранный статус.
      </Insight>
    </div>
  )
}
