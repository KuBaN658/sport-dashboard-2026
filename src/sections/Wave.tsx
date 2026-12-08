import { Baby, UserRoundCheck, UserRoundX, UsersRound } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { BarList, Insight, MetricCard, Panel } from '@/components/DashboardUI'
import { ChartTooltip } from '@/components/ChartTooltip'
import { colors, data, formatNumber, formatPercent, statusColors } from '@/lib/dashboard'

export function Wave() {
  const { attendance, family, overlap } = data.wave
  const conversionBars = [...data.wave.statuses]
    .sort((a, b) => b.attendanceRate - a.attendanceRate)
    .map((row) => ({
      label: row.status,
      value: Number((row.attendanceRate * 100).toFixed(1)),
      detail: `${row.attended} из ${row.registered}`,
      color: statusColors[row.status],
    }))
  const ageBars = family.ageMentions.map((row, index) => ({
    label: row.group.replace(' - ', '–'),
    value: row.mentions,
    detail: `${row.attendedMentions} среди пришедших`,
    color: [colors.lightBlue, colors.blue, colors.green][index],
  }))
  const staff = data.wave.statuses.find((row) => row.status === 'Сотрудник')
  const students = data.wave.statuses.find((row) => row.status === 'Студент')

  return (
    <div className="page-stack">
      <div className="metric-grid">
        <MetricCard
          label="Зарегистрировались"
          value={formatNumber(attendance.registered)}
          detail={`${data.quality.waveTechnicalRows} технические строки удалено · повторные ФИО сохранены`}
          icon={UsersRound}
        />
        <MetricCard
          label="Фактически пришли"
          value={formatNumber(attendance.attended)}
          detail={`${formatPercent(attendance.attendanceRate)} регистраций · включая ${attendance.handwritten} вписанных от руки`}
          icon={UserRoundCheck}
          accent="green"
        />
        <MetricCard
          label="Не пришли"
          value={formatNumber(attendance.notAttended)}
          detail={`${formatPercent(attendance.notAttended / attendance.registered)} зарегистрированных`}
          icon={UserRoundX}
          accent="orange"
        />
        <MetricCard
          label="Указали возраст детей"
          value={formatNumber(family.indicated)}
          detail={`${formatPercent(family.indicated / attendance.registered)} регистраций · ${family.attendedIndicated} среди пришедших`}
          icon={Baby}
          accent="navy"
        />
      </div>

      <Panel
        title="Конверсия регистрации в посещение"
        subtitle="Актуальная таблица с отметками посетивших · все содержательные записи"
        action={<span className="chart-peak-label">{formatPercent(attendance.attendanceRate)} пришли</span>}
      >
        <div className="overlap-number">
          <strong>{formatNumber(attendance.attended)}</strong>
          <span>подтверждённых посещений из {formatNumber(attendance.registered)} регистраций</span>
        </div>
        <div className="composition-bar overlap-bar" aria-label="Фактическая явка на Волну">
          <span style={{ width: `${attendance.attendanceRate * 100}%`, backgroundColor: colors.green }} />
          <span style={{ width: `${attendance.notAttended / attendance.registered * 100}%`, backgroundColor: colors.grey }} />
        </div>
        <div className="overlap-legend">
          <span><i style={{ backgroundColor: colors.green }} />Пришли: <strong>{attendance.attended}</strong></span>
          <span><i style={{ backgroundColor: colors.grey }} />Не пришли: <strong>{attendance.notAttended}</strong></span>
        </div>
        <Insight label="Правило явки" tone="green">
          Отметка «участник» означает посещение. В расчёт также включены <strong>{attendance.handwritten} человек, вписанных от руки на месте</strong>. Все остальные зарегистрировались, но не пришли.
        </Insight>
      </Panel>

      <div className="two-column-grid wave-main-grid">
        <Panel title="Конверсия по статусам" subtitle="Доля пришедших внутри каждой группы">
          <BarList items={conversionBars} max={45} valueSuffix="%" />
          <Insight label="Различие аудиторий" tone="orange">
            Среди известных статусов выше конверсия сотрудников — <strong>{formatPercent(staff?.attendanceRate ?? 0)}</strong>; у студентов — <strong>{formatPercent(students?.attendanceRate ?? 0)}</strong>. Это описательное различие, а не доказательство причины.
          </Insight>
        </Panel>

        <Panel title="Статусы зарегистрированных" subtitle="Статус из актуальной таблицы · неизвестные не перераспределяются">
          <div className="status-chart-layout">
            <div className="donut-wrap status-donut">
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={data.wave.statuses} dataKey="registered" nameKey="status" innerRadius={66} outerRadius={94} paddingAngle={3} stroke="none">
                    {data.wave.statuses.map((entry) => <Cell key={entry.status} fill={statusColors[entry.status]} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip suffix=" чел." />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center"><strong>{formatNumber(attendance.registered)}</strong><span>регистраций</span></div>
            </div>
            <div className="legend-list status-legend">
              {data.wave.statuses.map((entry) => (
                <div key={entry.status}>
                  <i style={{ backgroundColor: statusColors[entry.status] }} />
                  <span>{entry.status}</span>
                  <strong>{entry.registered}</strong>
                  <small>{formatPercent(entry.registered / attendance.registered)}</small>
                </div>
              ))}
            </div>
          </div>
          <p className="panel-footnote">У {data.quality.waveUnknownStatus} записей статус отсутствует или не распознан; они показаны отдельно.</p>
        </Panel>
      </div>

      <div className="two-column-grid family-grid">
        <Panel title="Семейный формат" subtitle="Только стандартные возрастные категории">
          <div className="family-summary">
            <div><strong>{family.indicated}</strong><span>указали возрастную категорию</span></div>
            <div><strong>{family.attendedIndicated}</strong><span>из них фактически пришли</span></div>
          </div>
          <BarList items={ageBars} />
          <p className="panel-footnote">Категории могут встречаться в одном ответе. Сумма упоминаний не равна числу детей; {data.quality.waveNonstandardFamilyAnswers} нестандартных ответа не включены.</p>
        </Panel>

        <Panel title="Пересечение с другими событиями" subtitle="Уникальные нормализованные ФИО · без e-mail">
          <div className="overlap-number">
            <strong>{formatPercent(overlap.matched / overlap.total)}</strong>
            <span>уникальных участников «Волны» сопоставились с основной таблицей</span>
          </div>
          <div className="composition-bar overlap-bar" aria-label="Пересечение аудитории Волны с основной таблицей">
            <span style={{ width: `${overlap.matched / overlap.total * 100}%`, backgroundColor: colors.orange }} />
            <span style={{ width: `${overlap.notMatched / overlap.total * 100}%`, backgroundColor: colors.blue }} />
          </div>
          <div className="overlap-legend">
            <span><i style={{ backgroundColor: colors.orange }} />Есть совпадение: <strong>{overlap.matched}</strong></span>
            <span><i style={{ backgroundColor: colors.blue }} />Не найдено: <strong>{overlap.notMatched}</strong></span>
          </div>
          <Insight label="Не путать с новой аудиторией" tone="neutral">
            Сопоставлено {overlap.matched} из {formatNumber(overlap.total)} уникальных ФИО. Отсутствие совпадения не доказывает, что человек новый: возможны ошибки распознавания, разные записи ФИО и полные тёзки.
          </Insight>
        </Panel>
      </div>
    </div>
  )
}
