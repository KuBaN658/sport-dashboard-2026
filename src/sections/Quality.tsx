import { AlertTriangle, Database, ListChecks, MailWarning, ShieldCheck } from 'lucide-react'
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
    { check: 'Строки без единого мероприятия', value: formatNumber(data.quality.emptyRows), share: formatPercent(data.quality.emptyRows / data.meta.mainRows), impact: 'Не участвуют в анализе активной аудитории' },
    { check: 'Удалённые повторные отправки на «Волну»', value: formatNumber(data.meta.removedWaveDuplicates), share: formatPercent(data.meta.removedWaveDuplicates / data.meta.waveRawRegistrations), impact: 'Без очистки завышают охват и доли каналов' },
    { check: 'Уникальные e-mail на «Волне»', value: formatNumber(data.quality.uniqueWaveEmails), share: formatPercent(data.quality.uniqueWaveEmails / data.meta.waveRawRegistrations), impact: `У ${data.quality.sharedEmailGroups} адресов разные ФИО: e-mail не всегда равен человеку` },
  ]

  return (
    <div className="page-stack">
      <div className="metric-grid">
        <MetricCard label="Без корпоративной почты" value={formatPercent(data.quality.missingEmailShare)} detail={`${data.quality.missingEmail} из ${data.meta.mainRows} строк основной таблицы`} icon={MailWarning} accent="orange" />
        <MetricCard label="Без подразделения" value={formatPercent(data.quality.missingDepartmentShare)} detail={`${data.quality.missingDepartment} строк · ${data.quality.departmentVariants} вариантов заполненных названий`} icon={Database} accent="navy" />
        <MetricCard label="Роль неизвестна" value={formatPercent(data.quality.unknownRolesShare)} detail={`${data.quality.unknownRoles} строк после классификации по домену`} icon={AlertTriangle} accent="orange" />
        <MetricCard label="Повторы на «Волне»" value={formatNumber(data.meta.removedWaveDuplicates)} detail={`${formatPercent(data.meta.removedWaveDuplicates / data.meta.waveRawRegistrations)} исходных отправок удалено при очистке`} icon={ShieldCheck} accent="green" />
      </div>

      <div className="two-column-grid quality-grid">
        <Panel title="Где теряется идентификация" subtitle="Доля регистраций без почты · только события с пропусками">
          <BarList items={missingBars} max={100} valueSuffix="%" />
          <Insight label="Неравномерное качество" tone="orange">
            Пропуски сосредоточены в нескольких событиях: на Плавательном фестивале без почты <strong>50 из 63</strong> участников, на Московском марафоне — <strong>48 из 66</strong>.
          </Insight>
        </Panel>

        <Panel title="Что мешает анализу" subtitle="Контроль качества исходных таблиц">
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

      <section className="action-plan">
        <div className="action-plan-heading">
          <ListChecks size={28} aria-hidden="true" />
          <span>План на следующий цикл</span>
          <h2>Сначала данные, затем удержание и масштабирование</h2>
        </div>
        <div className="action-plan-grid">
          <article>
            <span className="plan-number">01</span>
            <h3>Единый стандарт регистрации</h3>
            <ul>
              <li>Обязательные e-mail и статус участника.</li>
              <li>Длинный формат: событие, регистрация, участник, дата, роль, канал.</li>
              <li>Справочники подразделений, событий и каналов вместо свободного текста.</li>
            </ul>
          </article>
          <article>
            <span className="plan-number">02</span>
            <h3>Измерение результата</h3>
            <ul>
              <li>Отдельные отметки регистрации и фактической явки.</li>
              <li>Дата, вместимость и бюджет каждого мероприятия.</li>
              <li>UTM-метки приглашений и календарь коммуникаций.</li>
            </ul>
          </article>
          <article>
            <span className="plan-number">03</span>
            <h3>Развитие аудитории</h3>
            <ul>
              <li>Беговое сообщество и предложение следующего события после первой регистрации.</li>
              <li>Амбассадоры «Волны» и сегментированный следующий шаг для её участников.</li>
              <li>Число детей и возраст каждого ребёнка отдельными полями формы.</li>
            </ul>
          </article>
        </div>
      </section>

      <Insight label="Персональные данные" tone="green">
        В дашборде используются <strong>только агрегированные показатели</strong>. Доступ к исходным таблицам должен быть ограничен; технические поля следует собирать только при понятной необходимости и сроке хранения.
      </Insight>
    </div>
  )
}
