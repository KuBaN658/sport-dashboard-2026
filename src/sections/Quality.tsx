import { AlertTriangle, Database, MailWarning, ShieldCheck } from 'lucide-react'
import { BarList, Insight, MetricCard, Panel } from '@/components/DashboardUI'
import { colors, data, eventLabel, formatNumber, formatPercent } from '@/lib/dashboard'

export function Quality() {
  const missingBars = data.quality.missingEmailByEvent
    .filter((row) => row.missing > 0)
    .map((row) => ({
      label: eventLabel(row.event),
      value: Number((row.share * 100).toFixed(1)),
      detail: `${row.missing} из ${row.total} регистраций`,
      color: colors.red,
    }))

  const qualityRows = [
    { check: 'Нет корпоративной почты', value: formatNumber(data.quality.missingEmail), share: formatPercent(data.quality.missingEmailShare), impact: 'Нельзя надёжно определить роль и связать мероприятия' },
    { check: 'Не заполнено подразделение', value: formatNumber(data.quality.missingDepartment), share: formatPercent(data.quality.missingDepartmentShare), impact: 'Рейтинги подразделений будут неустойчивыми' },
    { check: 'Роль неизвестна после правил по домену', value: formatNumber(data.quality.unknownRoles), share: formatPercent(data.quality.unknownRolesShare), impact: 'Пропуски, внешние и некорректные адреса смешаны' },
    { check: 'Статус не указан или не распознан на «Волне»', value: formatNumber(data.quality.waveUnknownStatus), share: formatPercent(data.quality.waveUnknownStatusShare), impact: 'Пропуски и значения «Авито»/«ВК» не относятся к известным ролям' },
    { check: 'Повторные нормализованные ФИО на «Волне»', value: formatNumber(data.quality.waveDuplicateNames), share: formatPercent(data.quality.waveDuplicateNames / data.meta.waveRegistrations), impact: `Записи сохранены; у ${data.quality.waveAttendanceConflicts} ФИО отметки явки различаются` },
  ]

  return (
    <div className="page-stack">
      <div className="metric-grid">
        <MetricCard label="Без корпоративной почты" value={formatPercent(data.quality.missingEmailShare)} detail={`${data.quality.missingEmail} из ${data.meta.mainRows} строк основной таблицы`} icon={MailWarning} accent="orange" />
        <MetricCard label="Без подразделения" value={formatPercent(data.quality.missingDepartmentShare)} detail={`${data.quality.missingDepartment} строк · ${data.quality.departmentVariants} вариантов заполненных названий`} icon={Database} accent="navy" />
        <MetricCard label="Роль неизвестна" value={formatPercent(data.quality.unknownRolesShare)} detail={`${data.quality.unknownRoles} строк после классификации по домену`} icon={AlertTriangle} accent="orange" />
        <MetricCard label="Статус «Волны» неизвестен" value={formatPercent(data.quality.waveUnknownStatusShare)} detail={`${data.quality.waveUnknownStatus} из ${data.meta.waveRegistrations} записей · показаны отдельной категорией`} icon={ShieldCheck} accent="green" />
      </div>

      <div className="two-column-grid quality-grid">
        <Panel title="Где теряется идентификация" subtitle="Доля регистраций без почты · только события с пропусками">
          <BarList items={missingBars} max={100} valueSuffix="%" />
          <Insight label="Неравномерное качество" tone="orange">
            Пропуски сосредоточены в нескольких событиях: на Плавательном фестивале без почты <strong>50 из 63</strong> участников, на Московском марафоне — <strong>48 из 66</strong>.
          </Insight>
        </Panel>

        <Panel title="Что мешает анализу" subtitle="Контроль качества актуальных исходных таблиц">
          <div className="table-scroll">
            <table className="data-table quality-table">
              <thead><tr><th>Проверка</th><th>Значение</th><th>Доля</th></tr></thead>
              <tbody>
                {qualityRows.map((row) => (
                  <tr key={row.check}>
                    <td><strong>{row.check}</strong><span>{row.impact}</span></td>
                    <td>{row.value}</td>
                    <td>{row.share}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  )
}
