import { useMemo, useState } from 'react'
import { CalendarDays, Repeat2, UserRound, UserRoundCheck, UsersRound } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { BarList, Insight, MetricCard, Panel, SegmentControl, TextLinkButton } from '@/components/DashboardUI'
import { ChartTooltip } from '@/components/ChartTooltip'
import { colors, data, eventLabel, formatNumber, formatPercent } from '@/lib/dashboard'
import type { SectionId } from '@/lib/dashboard'

export function Overview({ onNavigate }: { onNavigate: (section: SectionId) => void }) {
  const [scope, setScope] = useState('all')
  const events = useMemo(() => {
    const filtered = scope === 'main'
      ? data.events.filter((event) => event.source === 'Основная таблица')
      : data.events
    return [...filtered]
      .sort((a, b) => b.registrations - a.registrations)
      .slice(0, 8)
      .map((event) => ({
        label: eventLabel(event.event),
        value: event.registrations,
        detail: formatPercent(event.share),
        color: event.source === 'Отдельная форма' ? colors.green : colors.blue,
      }))
  }, [scope])

  const shareData = [
    { name: 'Вышка на одной волне', value: data.meta.waveCleanRegistrations, fill: colors.green },
    { name: '15 событий основной таблицы', value: data.meta.mainParticipants, fill: colors.blue },
  ]
  const peopleTotal = data.meta.waveCleanRegistrations + data.meta.mainParticipants

  return (
    <div className="page-stack">
      <div className="metric-grid metric-grid-five">
        <MetricCard
          label="Регистрации после очистки"
          value={formatNumber(data.meta.cleanTotalRegistrations)}
          detail={`${formatNumber(data.meta.rawTotalRegistrations)} исходных · удалено ${data.meta.removedWaveDuplicates} повторов`}
          icon={UserRoundCheck}
        />
        <MetricCard
          label="Люди в основной таблице"
          value={formatNumber(data.meta.mainParticipants)}
          detail="Хотя бы одна регистрация на 15 событий"
          icon={UserRound}
        />
        <MetricCard
          label="Уникальные участники"
          value={formatNumber(data.meta.combinedUniquePeople)}
          detail="Объединение источников по нормализованному ФИО"
          icon={UsersRound}
          accent="navy"
        />
        <MetricCard
          label="Мероприятия"
          value={String(data.meta.events)}
          detail="15 событий + отдельная форма «Волны»"
          icon={CalendarDays}
          accent="green"
        />
        <MetricCard
          label="Повторно активные"
          value={formatPercent(data.activity.repeatShare)}
          detail={`${data.activity.repeatPeople} человека · ещё ${data.activity.waveAddedRepeatPeople} за счёт сопоставления с «Волной»`}
          icon={Repeat2}
          accent="orange"
        />
      </div>

      <div className="overview-grid">
        <Panel
          title="Охват мероприятий"
          subtitle="Регистрации после очистки · топ-8"
          className="overview-ranking"
          action={
            <SegmentControl
              label="Источник мероприятий"
              value={scope}
              onChange={setScope}
              options={[
                { value: 'all', label: 'Все' },
                { value: 'main', label: 'Без «Волны»' },
              ]}
            />
          }
        >
          <BarList items={events} />
          <TextLinkButton onClick={() => onNavigate('events')}>Все мероприятия и роли</TextLinkButton>
        </Panel>

        <Panel title="Структура охвата" subtitle="Люди после очистки · без вычета пересечений" className="share-panel">
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={shareData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={72}
                  outerRadius={98}
                  paddingAngle={3}
                  stroke="none"
                  startAngle={90}
                  endAngle={-270}
                >
                  {shareData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <strong>{formatPercent(data.meta.waveCleanRegistrations / peopleTotal)}</strong>
              <span>на «Волну»</span>
            </div>
          </div>
          <div className="legend-list">
            {shareData.map((entry) => (
              <div key={entry.name}>
                <i style={{ backgroundColor: entry.fill }} />
                <span>{entry.name}</span>
                <strong>{formatNumber(entry.value)}</strong>
              </div>
            ))}
          </div>
          <p className="panel-footnote">«Волна» — отдельная точка массового охвата, а не типичное событие основной таблицы.</p>
        </Panel>
      </div>

      <Insight label="Важно" tone="neutral">
        Анализ описывает <strong>регистрации, а не фактическое посещение</strong>. Для оценки эффективности событий нужны дата, вместимость, бюджет и отметка явки.
      </Insight>
    </div>
  )
}
