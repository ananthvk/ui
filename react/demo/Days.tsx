import { Plus } from '@phosphor-icons/react'
import { useState } from 'react'
import { addDays, Button, Calendar, DateField, DateRangeField, say, today, type CalendarEntry, type Range } from '@ananthvk/ui'

// Around today, so that there is always something to see.
const now = today()
const first: CalendarEntry[] = ([
  [-9, 'Certificate renewed'], [-6, 'Backup failed', '02:00', 'error'], [-6, 'Backup ran again', '09:40'], [-2, 'Photos moved'], [0, 'Update the git server', '18:00', 'main'], [0, 'Call about the domain', '11:30'],
  [3, 'Pay for storage'], [3, 'New disk arrives', '14:00'], [3, 'Test a restore', '16:30'], [3, 'Water the plants'], [8, 'Domain runs out', undefined, 'error'], [11, 'Half a day off'], [17, 'Yearly clean-up', '10:00', 'main'],
] as const).map(([n, title, time, tone]) => ({ day: addDays(now, n), title, time, tone }))

export function Days() {
  const [entries, setEntries] = useState(first)
  const [range, setRange] = useState<Range>({ from: addDays(now, -6), to: addDays(now, 3) })
  return <>
    <section><h1>Calendar</h1>
      <Calendar entries={entries} defaultValue={now}>{(day) => <Button icon={<Plus weight="bold" />} onClick={() => { setEntries([...entries, { day, title: 'Something new' }]); say('Added in this example', { undo: () => setEntries(entries) }) }}>Add something</Button>}</Calendar>
    </section>
    <div className="two">
      <section className="stack"><h2>Asking for a date</h2>
        <p className="muted">Type it in almost any way, such as “4 jan” or “tomorrow”, or open the calendar. Phones open their own.</p>
        <DateField label="Start on" name="start" defaultValue={addDays(now, 3)} min={now} hint="From today on." />
        <DateRangeField label="Show backups" value={range} onValueChange={setRange} />
      </section>
      <section className="stack"><h2>Small, on the page</h2><p className="muted">Weekends are taken here.</p>
        <Calendar min={addDays(now, -20)} off={(d) => [0, 6].includes(new Date(d).getUTCDay())} /></section>
    </div>
  </>
}
