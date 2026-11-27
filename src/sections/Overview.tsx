import { useMemo, useState } from 'react'
import { CalendarDays, Repeat2, UserRoundCheck, UsersRound } from 'lucide-react'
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
    { name: '15 событий основной таблицы', value: data.meta.mainRegistrations, fill: colors.blue },
  ]

  return (
    <div className="page-stack">
      <div className="metric-grid">
        <MetricCard
          label="Регистрации после очистки"
          value={formatNumber(data.meta.cleanTotalRegistrations)}
          detail={`${formatNumber(data.meta.rawTotalRegistrations)} исходных · удалено ${data.meta.removedWaveDuplicates} повторов`}
          icon={UserRoundCheck}
        />
        <MetricCard
          label="Уникальные участники"
          value={formatNumber(data.meta.combinedUniquePeople)}
          detail="Оценка объединения по e-mail и ФИО"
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
          detail={`${data.activity.repeatPeople} человека · ${formatPercent(data.activity.repeatRegistrationShare)} регистраций основной таблицы`}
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

        <Panel title="Структура охвата" subtitle="Две части общего портфеля" className="share-panel">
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
              <strong>{formatPercent(data.meta.waveCleanRegistrations / data.meta.cleanTotalRegistrations)}</strong>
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

      <div className="decision-strip">
        <div className="decision-heading">
          <span>Что делать дальше</span>
          <h2>Три сигнала для спортивной дирекции</h2>
        </div>
        <div className="decision-items">
          <button type="button" onClick={() => onNavigate('retention')}>
            <strong>{data.activity.runningCommunity.participants}</strong>
            <span>участников бегового ядра</span>
            <p>Объединить три марафона в постоянное сообщество.</p>
          </button>
          <button type="button" onClick={() => onNavigate('wave')}>
            <strong>{formatPercent(data.wave.personalInvitations / data.meta.waveCleanRegistrations)}</strong>
            <span>пришли по личным приглашениям</span>
            <p>Масштабировать амбассадоров и измерять их ссылки.</p>
          </button>
          <button type="button" onClick={() => onNavigate('quality')}>
            <strong>{formatPercent(data.quality.missingEmailShare)}</strong>
            <span>строк без корпоративной почты</span>
            <p>Сделать e-mail и роль обязательными при регистрации.</p>
          </button>
        </div>
      </div>

      <Insight label="Важно" tone="neutral">
        Анализ описывает <strong>регистрации, а не фактическое посещение</strong>. Для оценки эффективности событий нужны дата, вместимость, бюджет и отметка явки.
      </Insight>
    </div>
  )
}
