import { ClipboardList, DoorOpen, UsersRound } from 'lucide-react'
import { BarList, Insight, MetricCard, Panel } from '@/components/DashboardUI'
import { colors, data, formatNumber, formatPercent, statusColors } from '@/lib/dashboard'

export function AttendanceReport({ yoga = false }: { yoga?: boolean }) {
  const { attendance, statuses } = yoga ? data.yoga : data.runningMeeting
  const registered = yoga ? data.meta.yogaRegistrations : data.meta.runningMeetingRegistrations
  const shareOfRegistered = (value: number) => formatPercent(value / registered)

  return (
    <div className="page-stack">
      <div className="metric-grid metric-grid-three">
        <MetricCard
          label="Пришли всего"
          value={formatNumber(attendance.attended)}
          detail={`${attendance.registeredAttended} по регистрации и ${attendance.walkIns} без неё`}
          icon={UsersRound}
          accent="navy"
        />
        <MetricCard
          label="Зарегистрировались"
          value={formatNumber(registered)}
          detail={`Из них пришли ${attendance.registeredAttended} (${shareOfRegistered(attendance.registeredAttended)})`}
          icon={ClipboardList}
        />
        <MetricCard
          label="Пришли без регистрации"
          value={formatNumber(attendance.walkIns)}
          detail={`${formatPercent(attendance.walkIns / attendance.attended)} от всех посетителей`}
          icon={DoorOpen}
          accent="green"
        />
      </div>

      <div className="two-column-grid">
        <Panel title="Явка и регистрация" subtitle={`Доли от ${registered} зарегистрировавшихся`}>
          <BarList max={registered} items={[
            { label: 'Пришли по регистрации', value: attendance.registeredAttended, detail: shareOfRegistered(attendance.registeredAttended) },
            { label: 'Не пришли', value: attendance.notAttended, detail: shareOfRegistered(attendance.notAttended), color: colors.grey },
          ]} />
        </Panel>
        <Panel title="Кто пришёл" subtitle={`Доли от ${attendance.attended} посетителей.${yoga ? '' : ' У одного человека может быть несколько ролей.'}`}>
          <BarList max={attendance.attended} items={statuses.map((row) => ({
            label: row.status,
            value: row.attended,
            detail: formatPercent(row.attended / attendance.attended),
            color: statusColors[row.status],
          }))} />
        </Panel>
      </div>

      <Insight label="Как считали" tone="neutral">
        {yoga ? <>
          В 73 анкетах нашли две пары повторных ответов. Каждого человека учли один раз.
          Галочки в печатном списке подтверждают явку. Из рукописного списка учтены строки с третьей по девятую.
          Роли взяты из анкет. Для посетителей без регистрации адрес edu.hse.ru указывает на студента,
          hse.ru — на сотрудника. Без почты ВШЭ роль неизвестна.
        </> : <>
        Явка по регистрации отмечена плюсами в печатном списке. Рукописные записи учтены как визиты без регистрации.
        Каждый посетитель учтён во всех указанных ролях, поэтому сумма долей может превышать 100%.
        Категория «Другие» включает статусы «Друг Вышки» и «Союз любителей бега».
        </>}
      </Insight>
    </div>
  )
}
