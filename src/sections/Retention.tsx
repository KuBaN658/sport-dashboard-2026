import { Activity, Footprints, Repeat2, UsersRound } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BarList, Insight, MetricCard, Panel } from '@/components/DashboardUI'
import { ChartTooltip } from '@/components/ChartTooltip'
import { colors, data, eventLabel, formatNumber, formatPercent, roleColors } from '@/lib/dashboard'

export function Retention() {
  const activityData = data.activity.distribution.map((row) => ({
    ...row,
    label: String(row.events),
  }))
  const roleBars = data.activity.byRole.map((row) => ({
    label: row.role,
    value: Number((row.repeatShare * 100).toFixed(1)),
    detail: `${row.participants} чел. · ${row.averageEvents.toFixed(2).replace('.', ',')} соб.`,
    color: roleColors[row.role],
  }))
  const pairBars = data.activity.topPairs.map((row) => ({
    label: `${eventLabel(row.first)} ↔ ${eventLabel(row.second)}`,
    value: row.shared,
  }))
  const staffRepeat = data.activity.byRole.find((row) => row.role === 'Сотрудник')?.repeatShare ?? 0
  const studentRepeat = data.activity.byRole.find((row) => row.role === 'Студент или выпускник')?.repeatShare ?? 0

  return (
    <div className="page-stack">
      <div className="metric-grid metric-grid-three">
        <MetricCard
          label="Одно событие основной таблицы"
          value={formatNumber(data.activity.distribution[0].people)}
          detail={`${formatPercent(data.activity.distribution[0].share)} активной аудитории · основная таблица`}
          icon={UsersRound}
          accent="navy"
        />
        <MetricCard
          label="Повторно активные"
          value={formatNumber(data.activity.repeatPeople)}
          detail={`${formatPercent(data.activity.repeatShare)} участников · с учётом совпадений по ФИО во всех списках`}
          icon={Repeat2}
        />
        <MetricCard
          label="Вклад повторно активных"
          value={formatPercent(data.activity.repeatRegistrationShare)}
          detail={`${Math.round(data.meta.mainRegistrations * data.activity.repeatRegistrationShare)} из ${data.meta.mainRegistrations} регистраций`}
          icon={Activity}
          accent="green"
        />
      </div>

      <div className="two-column-grid retention-charts">
        <Panel title="Сколько событий выбирает один человек" subtitle={`Основная таблица · ${data.meta.mainParticipants} человека`}>
          <div className="chart-container" aria-label="Распределение участников по числу мероприятий">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={activityData} margin={{ top: 18, right: 8, left: -20, bottom: 0 }} accessibilityLayer>
                <CartesianGrid vertical={false} stroke={colors.grid} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#607180', fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#607180', fontSize: 12 }} />
                <Tooltip content={<ChartTooltip suffix=" чел." />} cursor={{ fill: '#F0F5F8' }} />
                <Bar dataKey="people" name="Участники" radius={[5, 5, 0, 0]} maxBarSize={42}>
                  {activityData.map((entry) => (
                    <Cell key={entry.events} fill={entry.events === 1 ? colors.grey : colors.blue} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="axis-caption">Количество мероприятий на человека</p>
        </Panel>

        <Panel title="Повторная активность по ролям" subtitle="Участники основной таблицы с регистрацией или визитом ещё на одно событие">
          <BarList items={roleBars} max={45} valueSuffix="%" />
          <Insight label="Различие аудиторий" tone="orange">
            Сотрудники возвращаются чаще: <strong>{formatPercent(staffRepeat)}</strong> против <strong>{formatPercent(studentRepeat)}</strong> у студентов и выпускников. Сценарии удержания стоит проектировать отдельно.
          </Insight>
        </Panel>
      </div>

      <section className="running-banner">
        <div className="running-copy">
          <Footprints size={28} aria-hidden="true" />
          <span>Беговое сообщество</span>
          <h2>Устойчивый интерес уже сформирован</h2>
          <p>Казанский марафон, «Белые ночи» и Московский марафон объединяют участников сильнее любых других пар событий.</p>
        </div>
        <div className="running-stats">
          <div><strong>{data.activity.runningCommunity.participants}</strong><span>уникальных участников</span></div>
          <div><strong>{data.activity.runningCommunity.repeat}</strong><span>выбрали минимум два старта</span></div>
          <div><strong>{data.activity.runningCommunity.allThree}</strong><span>прошли все три</span></div>
        </div>
        <p className="running-action">Следующий шаг: общий календарь, тренировки, единый канал и механика за участие в нескольких стартах.</p>
      </section>

      <Panel title="Связи между мероприятиями" subtitle="Топ-10 пар по числу общих участников">
        <BarList items={pairBars} />
        <Insight label="Возможность для развития" tone="green">
          Первые три места занимают пары беговых событий. Их стоит продвигать как связанную программу, а не как изолированные регистрации.
        </Insight>
      </Panel>
    </div>
  )
}
