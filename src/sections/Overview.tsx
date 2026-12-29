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
        color: event.source === 'Таблица посещаемости' ? colors.green
          : event.event === data.yoga.event ? colors.lightBlue
          : event.event === data.runningMeeting.event ? colors.orange : colors.blue,
      }))
  }, [scope])

  const shareData = [
    { name: 'Вышка на одной волне', value: data.meta.waveRegistrations, fill: colors.green },
    { name: '15 событий основной таблицы', value: data.meta.mainRegistrations, fill: colors.blue },
    { name: data.yoga.event, value: data.meta.yogaRegistrations, fill: colors.lightBlue },
    { name: data.runningMeeting.event, value: data.meta.runningMeetingRegistrations, fill: colors.orange },
  ]

  return (
    <div className="page-stack">
      <div className="metric-grid metric-grid-five">
        <MetricCard
          label="Всего регистраций"
          value={formatNumber(data.meta.totalRegistrations)}
          detail={`В том числе ${data.meta.runningMeetingRegistrations} на встречу бегового клуба и ${data.meta.yogaRegistrations} на йогу`}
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
          detail="Оценка объединения источников по нормализованному ФИО"
          icon={UsersRound}
          accent="navy"
        />
        <MetricCard
          label="Мероприятия"
          value={String(data.meta.events)}
          detail="15 событий основной таблицы, «Волна», встреча бегового клуба и йога"
          icon={CalendarDays}
          accent="green"
        />
        <MetricCard
          label="Повторно активные"
          value={formatPercent(data.activity.repeatShare)}
          detail={`${data.activity.repeatPeople} человек · ещё ${data.activity.repeatPeople - data.activity.mainRepeatPeople} по совпадениям ФИО с другими списками`}
          icon={Repeat2}
          accent="orange"
        />
      </div>

      <div className="overview-grid">
        <Panel
          title="Охват мероприятий"
          subtitle="Регистрации · топ-8"
          className="overview-ranking"
          action={
            <SegmentControl
              label="Источник мероприятий"
              value={scope}
              onChange={setScope}
              options={[
                { value: 'all', label: 'Все' },
                { value: 'main', label: 'Основная таблица' },
              ]}
            />
          }
        >
          <BarList items={events} />
          <TextLinkButton onClick={() => onNavigate('events')}>Все мероприятия и роли</TextLinkButton>
        </Panel>

        <Panel title="Структура регистраций" subtitle="Распределение по источникам" className="share-panel">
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
              <strong>{formatPercent(data.meta.waveRegistrations / data.meta.totalRegistrations)}</strong>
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
          <p className="panel-footnote">«Волна» — отдельная точка массового охвата; для неё также известна фактическая явка.</p>
        </Panel>
      </div>

      <Insight label="Важно" tone="neutral">
        На «Волну» пришли <strong>{data.wave.attendance.attended} из {data.meta.waveRegistrations} ({formatPercent(data.wave.attendance.attendanceRate)})</strong>.
        На встречу бегового клуба пришли <strong>{data.runningMeeting.attendance.attended} человек</strong>, в том числе <strong>{data.runningMeeting.attendance.walkIns} без регистрации</strong>.
        <TextLinkButton onClick={() => onNavigate('running-meeting')}>Подробнее о встрече</TextLinkButton>
        На йогу пришли <strong>{data.yoga.attendance.attended} человек</strong>, из них {data.yoga.attendance.walkIns} без регистрации.
        <TextLinkButton onClick={() => onNavigate('yoga')}>Подробнее о йоге</TextLinkButton>
      </Insight>
    </div>
  )
}
