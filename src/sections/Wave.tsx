import { CalendarCheck2, HeartHandshake, MailCheck, UsersRound } from 'lucide-react'
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceArea,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarList, Insight, MetricCard, Panel } from '@/components/DashboardUI'
import { ChartTooltip } from '@/components/ChartTooltip'
import {
  channelLabel,
  colors,
  data,
  formatLongDate,
  formatNumber,
  formatPercent,
  formatShortDate,
  statusColors,
} from '@/lib/dashboard'

export function Wave() {
  const channelBars = [...data.wave.channels]
    .sort((a, b) => b.participants - a.participants)
    .map((row) => ({
      label: channelLabel(row.channel),
      value: row.participants,
      detail: formatPercent(row.share),
      color: row.channel.startsWith('Меня позвал') ? colors.green : colors.blue,
    }))
  const ageBars = data.wave.family.ageMentions.map((row, index) => ({
    label: row.group.replace(' - ', '–'),
    value: row.mentions,
    color: [colors.lightBlue, colors.blue, colors.green][index],
  }))
  const totalOverlap = data.wave.overlap.matched + data.wave.overlap.notMatched

  return (
    <div className="page-stack">
      <div className="metric-grid">
        <MetricCard
          label="Участники после очистки"
          value={formatNumber(data.meta.waveCleanRegistrations)}
          detail={`${data.meta.waveRawRegistrations} исходных отправок · ${data.meta.removedWaveDuplicates} повторов удалено`}
          icon={UsersRound}
        />
        <MetricCard
          label="Личные приглашения"
          value={formatNumber(data.wave.personalInvitations)}
          detail={`${formatPercent(data.wave.personalInvitations / data.meta.waveCleanRegistrations)} участников · крупнейший блок привлечения`}
          icon={HeartHandshake}
          accent="green"
        />
        <MetricCard
          label="Пик 4–5 июня"
          value={formatNumber(data.wave.peakTwoDays)}
          detail={`${formatPercent(data.wave.peakTwoDays / data.meta.waveRawRegistrations)} всех исходных отправок`}
          icon={CalendarCheck2}
          accent="orange"
        />
        <MetricCard
          label="Указали возраст детей"
          value={formatNumber(data.wave.family.indicated)}
          detail={`${formatPercent(data.wave.family.indicated / data.meta.waveCleanRegistrations)} участников · семейная нагрузка требует уточнения`}
          icon={MailCheck}
          accent="navy"
        />
      </div>

      <Panel
        title="Динамика отправок формы"
        subtitle="21 мая — 14 июня 2026 · все исходные отправки, включая повторные"
        action={<span className="chart-peak-label">Пик: {data.wave.peakSubmissions} · {formatShortDate(data.wave.peakDate)}</span>}
      >
        <div className="chart-container wave-line-chart" aria-label="Отправки формы на Волну по дням">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={data.wave.daily} margin={{ top: 18, right: 18, left: -14, bottom: 0 }} accessibilityLayer>
              <CartesianGrid vertical={false} stroke={colors.grid} />
              <XAxis
                dataKey="date"
                tickFormatter={formatShortDate}
                tickLine={false}
                axisLine={false}
                interval={3}
                tick={{ fill: '#607180', fontSize: 12 }}
              />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: '#607180', fontSize: 12 }} />
              <Tooltip content={<ChartTooltip suffix=" отправок" />} labelFormatter={(label) => formatLongDate(String(label))} />
              <ReferenceArea x1="2026-06-04" x2="2026-06-05" fill={colors.orange} fillOpacity={0.12} />
              <Line type="monotone" dataKey="submissions" name="Отправки" stroke={colors.blue} strokeWidth={2.5} dot={{ r: 3, fill: colors.blue, strokeWidth: 0 }} activeDot={{ r: 5 }} />
              <ReferenceDot x={data.wave.peakDate} y={data.wave.peakSubmissions} r={6} fill={colors.orange} stroke="#F7F9FB" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <Insight label="Планирование кампании" tone="orange">
          На 4–5 июня пришлось <strong>210 отправок (24,7%)</strong>, максимум — <strong>111 отправок 5 июня</strong>. Чтобы объяснить всплески, нужен календарь публикаций и рассылок.
        </Insight>
      </Panel>

      <div className="two-column-grid wave-main-grid">
        <Panel title="Каналы привлечения" subtitle="Последние ответы 823 участников · топ-10 и другие ответы">
          <BarList items={channelBars} />
          <Insight label="Главный канал" tone="green">
            Три варианта личных приглашений принесли <strong>349 участников (42,4%)</strong>. Стоит дать амбассадорам готовые материалы и ссылки с UTM-метками.
          </Insight>
        </Panel>

        <Panel title="Статусы участников" subtitle="Самостоятельно выбранный статус в форме">
          <div className="status-chart-layout">
            <div className="donut-wrap status-donut">
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={data.wave.statuses} dataKey="participants" nameKey="status" innerRadius={66} outerRadius={94} paddingAngle={3} stroke="none">
                    {data.wave.statuses.map((entry) => <Cell key={entry.status} fill={statusColors[entry.status]} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip suffix=" чел." />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center"><strong>823</strong><span>участника</span></div>
            </div>
            <div className="legend-list status-legend">
              {data.wave.statuses.map((entry) => (
                <div key={entry.status}>
                  <i style={{ backgroundColor: statusColors[entry.status] }} />
                  <span>{entry.status}</span>
                  <strong>{entry.participants}</strong>
                  <small>{formatPercent(entry.share)}</small>
                </div>
              ))}
            </div>
          </div>
          <p className="panel-footnote">«Волна» объединяет несколько аудиторий, а не работает только со студентами.</p>
        </Panel>
      </div>

      <details className="channel-details">
        <summary>
          <span>Состав аудитории по ключевым каналам</span>
          <small>7 каналов · абсолютные значения</small>
        </summary>
        <div className="table-scroll">
          <table className="data-table channel-table">
            <thead>
              <tr><th>Канал</th><th>Всего</th><th>Студенты</th><th>Выпускники</th><th>Сотрудники</th><th>Внешние гости</th></tr>
            </thead>
            <tbody>
              {data.wave.channelAudience.map((row) => (
                <tr key={row.channel}>
                  <td>{channelLabel(row.channel)}</td>
                  <td><strong>{row.total}</strong></td>
                  <td>{row.student}</td><td>{row.alumni}</td><td>{row.staff}</td><td>{row.external}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="channel-insights">
          <p><strong>67,1%</strong> пришедших через корпоративную рассылку — сотрудники.</p>
          <p><strong>94,3%</strong> ответов из HSE App X — студенты.</p>
        </div>
      </details>

      <div className="two-column-grid family-grid">
        <Panel title="Семейный формат">
          <div className="family-summary">
            <div><strong>202</strong><span>указали возрастную категорию</span></div>
            <div><strong>621</strong><span>не указали возраст детей</span></div>
          </div>
          <BarList items={ageBars} />
          <p className="panel-footnote">Категории могут встречаться в одном ответе, поэтому сумма упоминаний больше 202.</p>
        </Panel>

        <Panel title="Пересечение с другими событиями" subtitle="Сопоставление только по нормализованному ФИО, без e-mail">
          <div className="overlap-number">
            <strong>{formatPercent(data.wave.overlap.matched / totalOverlap)}</strong>
            <span>участников «Волны» сопоставились с основной таблицей</span>
          </div>
          <div className="composition-bar overlap-bar" aria-label="Пересечение аудитории Волны с основной таблицей">
            <span style={{ width: `${data.wave.overlap.matched / totalOverlap * 100}%`, backgroundColor: colors.orange }} />
            <span style={{ width: `${data.wave.overlap.notMatched / totalOverlap * 100}%`, backgroundColor: colors.blue }} />
          </div>
          <div className="overlap-legend">
            <span><i style={{ backgroundColor: colors.orange }} />Есть совпадение: <strong>{data.wave.overlap.matched}</strong></span>
            <span><i style={{ backgroundColor: colors.blue }} />Не найдено: <strong>{data.wave.overlap.notMatched}</strong></span>
          </div>
          <Insight label="Не путать с новой аудиторией" tone="neutral">
            Отсутствие совпадения не доказывает, что человек новый: возможны ошибки и разные записи ФИО. Совпадения по ФИО также могут включать полных тёзок.
          </Insight>
        </Panel>
      </div>
    </div>
  )
}
