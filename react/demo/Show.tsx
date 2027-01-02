import { ArrowsClockwise, Database, Gear, Plus, Trash } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Article, ask, BarChart, Button, Checkbox, Code, createMessages, Dialog, Empty, Folds, Keys, LineChart, Loading, Menu, MenuItem, MenuLine, Meter, Meters, Note, Panel, Progress, Quote, say, SelectField, Status, Table, Tag, TextField, Theme, ThemeSwitch, Tip, useDesign } from '@ananthvk/ui'
import { code, hours, latency, memory, requests, sent, weeks } from './data'

const phone = createMessages()
interface Service { id: string; name: string; address: string; state: 'ok' | 'warning' | 'error'; says: string; used: number; of: number; cpu: number; backup: string | null; hours: number }
const first: Service[] = [
  { id: 'git', name: 'Git server', address: 'git.home', state: 'warning', says: 'Memory almost full', used: 612, of: 640, cpu: 3.8, backup: '2 hours ago', hours: 2 },
  { id: 'web', name: 'Web proxy', address: 'proxy.home', state: 'ok', says: 'Running', used: 38, of: 128, cpu: 1.2, backup: '2 hours ago', hours: 2 },
  { id: 'dns', name: 'DNS', address: 'dns.home', state: 'ok', says: 'Running', used: 82, of: 256, cpu: 0.6, backup: 'Yesterday', hours: 26 },
  { id: 'photos', name: 'Photos', address: 'photos.home', state: 'error', says: 'Stopped', used: 0, of: 1024, cpu: 0, backup: '9 days ago', hours: 216 },
  { id: 'notes', name: 'Notes', address: 'notes.home', state: 'ok', says: 'Running', used: 64, of: 256, cpu: 0.4, backup: 'Yesterday', hours: 26 },
  { id: 'monitor', name: 'Monitoring', address: 'status.home', state: 'ok', says: 'Running', used: 36, of: 256, cpu: 0.3, backup: null, hours: NaN },
  { id: 'music', name: 'Music', address: 'music.home', state: 'ok', says: 'Running', used: 212, of: 512, cpu: 2.1, backup: '3 days ago', hours: 72 },
]
const albums = [
  { name: 'Three days in the hills', dates: '12 to 14 November', photos: 214, shape: 'M6 34 17 16l7 10 5-7 9 15z' },
  { name: 'At the lake', dates: '3 October', photos: 86, shape: 'M6 18q5-5 10 0t10 0 10 0M6 28q5-5 10 0t10 0 10 0' },
  { name: 'The new garden', dates: 'Since March', photos: 41, shape: 'M22 36V18M22 24q-10 0-11-11 11 0 11 11zM22 20q0-9 10-10 0 10-10 10z' },
]

export function Data() {
  return <>
    <Services />
    <section><h2>Charts</h2>
      <div className="charts">
        <LineChart title="Requests" unit="Per second, last 24 hours" labels={hours} series={[{ name: 'Requests', values: requests }]} note={{ at: 2, text: 'The nightly backup' }} />
        <BarChart title="Data sent" unit="GB a day" rows={sent} />
      </div>
    </section>
    <div className="two">
      <section><h2>Comparing</h2><LineChart title="Response time" unit="Milliseconds" labels={weeks} series={latency} from={30} to={70} /></section>
      <section><h2>Long names</h2><BarChart way="across" title="Storage" unit="GB" rows={[{ name: 'Photos', value: 184, now: true }, { name: 'Music', value: 96 }, { name: 'Backups', value: 71 }, { name: 'Repositories', value: 12 }]} /></section>
    </div>
    <section><h2>With pictures</h2><Table className="pictured" hideTitle title="Albums" rows={albums} rowKey={(a) => a.name} picture={(a) => <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="6" fill="var(--accent-fill)" /><path d={a.shape} fill="none" stroke="var(--on-fill)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>} columns={[{ key: 'name', label: 'Album' }, { key: 'dates', label: 'When' }, { key: 'photos', label: 'Photos' }]} /></section>
    <section><h2>How full</h2><Meters label="Memory" unit="MB" rows={memory} /></section>
  </>
}

function Services() {
  const [rows, setRows] = useState(first)
  const remove = async (gone: Service[], after?: () => void) => {
    const names = gone.length === 1 ? gone[0]!.name : `${gone.length} services`
    if (!(await ask({ title: `Delete ${names}?`, text: 'Its settings and backups will be gone for good.', action: 'Delete', safe: 'Keep' }))) return
    setRows((r) => r.filter((x) => !gone.includes(x)))
    after?.()
    say(`${names} deleted`)
  }
  const restart = (which: Service[]) => say(which.length === 1 ? `${which[0]!.name} is restarting` : `${which.length} services are restarting`, { undo: () => say('Restart cancelled') })
  return (
    <section>
      <h1>Table</h1>
      <Table
        title="Services" rows={rows} rowKey={(s) => s.id} defaultSort={{ key: 'memory', down: true }} search="Name, address or state"
        filters={[{ label: 'Needs attention', keep: (s) => s.state !== 'ok' }]}
        attention={(s) => s.state !== 'ok' && s.state}
        extra={<AddService />}
        columns={[
          { key: 'name', label: 'Service', value: (s) => `${s.name} ${s.address}`, cell: (s) => <>{s.name}<small>{s.address}</small></>, total: (r) => `${r.length} services` },
          { key: 'says', label: 'Status', cell: (s) => <Status tone={s.state === 'ok' ? undefined : s.state}>{s.says}</Status> },
          { key: 'memory', label: 'Memory', value: (s) => s.used, cell: (s) => <Meter value={s.used} max={s.of} label={`${s.used} MB`} />, total: (r) => `${r.reduce((n, s) => n + s.used, 0).toLocaleString()} MB` },
          { key: 'cpu', label: 'CPU', cell: (s) => `${s.cpu.toFixed(1)}%`, total: (r) => `${r.reduce((n, s) => n + s.cpu, 0).toFixed(1)}%` },
          { key: 'backup', label: 'Last backup', value: (s) => s.hours, cell: (s) => s.backup, number: true, phone: 'more' },
        ]}
        rowName={(s) => s.name}
        picked={(some, clear) => <><Button icon={<ArrowsClockwise weight="bold" />} onClick={() => { restart(some); clear() }}>Restart</Button><Button kind="danger" icon={<Trash weight="bold" />} onClick={() => remove(some, clear)}>Delete</Button></>}
        actions={(s) => (
          <Menu dots label={`Actions for ${s.name}`}>
            <MenuItem icon={<ArrowsClockwise weight="bold" />} onClick={() => restart([s])}>{s.state === 'error' ? 'Start' : 'Restart'}</MenuItem>
            <MenuItem icon={<Database weight="bold" />} onClick={() => say(`Backing up ${s.name}`)}>Back up now</MenuItem>
            <MenuItem icon={<Gear weight="bold" />} onClick={() => say('Settings are not part of this example')}>Settings</MenuItem>
            <MenuLine />
            <MenuItem danger icon={<Trash weight="bold" />} onClick={() => remove([s])}>Delete</MenuItem>
          </Menu>
        )}
      />
    </section>
  )
}

const AddService = () => (
  <Dialog title="Add a service" text="It shows up in the table once it answers." trigger={<Button kind="main" icon={<Plus weight="bold" />}>Add service</Button>}>
    {(close) => <form className="form" onSubmit={(e) => { e.preventDefault(); close(); say('This is only an example, so nothing was added') }}>
      <TextField label="New name" autoComplete="off" placeholder="Calendar" />
      <div className="pair"><TextField label="Address" defaultValue="calendar.home" autoComplete="off" /><SelectField label="Runs on" defaultValue="4" options={[{ value: '4', label: 'pi-04' }, { value: '5', label: 'pi-05' }]} /></div>
      <Checkbox label="Back it up too" defaultChecked />
      <div className="av-dialog-buttons"><Button onClick={close}>Cancel</Button><Button kind="main" type="submit">Add</Button></div>
    </form>}
  </Dialog>
)

export function Says() {
  const [open, setOpen] = useState(true)
  const [round, setRound] = useState(0)
  const [done, setDone] = useState(64)
  const design = useDesign()
  const [tags, setTags] = useState(['Website', 'Home', 'Nightly'])
  useEffect(() => { if (done >= 100) return; const t = setTimeout(() => setDone(done + 1), 900); return () => clearTimeout(t) }, [done])
  return <>
    <div className="two">
      <section className="stack">
        <h1>Messages</h1>
        <Note tone="warning" title="Git server is almost out of memory" action={<Button onClick={() => say('The limit is 1 GB now', { undo: () => say('Back to 640 MB') })}>Raise the limit to 1 GB</Button>}>It uses 612 of 640 MB and will restart when it runs out.</Note>
        {open && <Note title="Backups run at 02:00" onClose={() => setOpen(false)}>Choose another time in the settings.</Note>}
        <div className="row">
          <Button onClick={() => say('Backup deleted', { undo: () => say('Backup restored') })}>With undo</Button>
          <Button onClick={() => say('Could not reach photos.home. Check that it is on.', { tone: 'error' })}>Error</Button>
          <Button kind="danger" onClick={async () => { if (await ask({ title: 'Delete this backup?', text: 'The copy from 30 December will be gone for good.', action: 'Delete', safe: 'Keep' })) say('Nothing was deleted, this is an example') }}>Delete backup</Button>
        </div>
      </section>
      <section className="stack">
        <h2>Dialog and tip</h2>
        <p className="about">A short task without leaving the page. On a phone it rises from the bottom.</p>
        <div className="row"><AddService /><Tip words="Runs every night at 02:00"><Button>Back up now</Button></Tip></div>
        <h2 className="next">Labels</h2>
        <div className="row"><Tag tone="success">Healthy</Tag><Tag tone="warning">Almost full</Tag><Tag tone="error">Stopped</Tag></div>
        <div className="row">{tags.map((t) => <Tag key={t} onRemove={() => { setTags(tags.filter((x) => x !== t)); say(`${t} removed`, { undo: () => setTags(tags) }) }}>{t}</Tag>)}</div>
      </section>
    </div>
    <div className="two">
      <section className="stack"><h2>Progress</h2><Progress label="Copying 31 December" value={done} /><Progress label="Looking for changes" /></section>
      <section className="stack"><h2>Loading</h2><div className="room"><Loading key={round} label="Loading backups" /></div><Button onClick={() => setRound(round + 1)}>Show again</Button></section>
    </div>
    <section className="stack">
      <h2>A screen in a page</h2>
      <p className="about">For a preview. What opens in it stays in it, and it is laid out as on a phone because it is that narrow.</p>
      <Theme inside design={design && { from: design }} className="phone" role="group" aria-label="Example screen">
        <div className="stack">
          <b>Photos</b><p>1,204 pictures, 8.1 GB</p>
          <Button onClick={() => phone.say('Album shared')}>Share album</Button>
          <ThemeSwitch save={false} />
          <Button kind="danger" onClick={async () => { if (await phone.ask({ title: 'Delete this album?', text: 'The pictures in it stay.', action: 'Delete', safe: 'Keep' })) phone.say('Album deleted') }}>Delete album</Button>
        </div>
        <phone.Messages place="over" label="Messages in the example screen" />
      </Theme>
    </section>
    <section><h2>Nothing there yet</h2><Empty level={3} title="No backups yet" text="Backups run every night once you choose a folder." action={<Button kind="main" onClick={() => say('This is only an example')}>Choose a folder</Button>} example={['31 December, 1.2 GB', '30 December, 1.2 GB']} /></section>
  </>
}

export function Reading() {
  return <>
    <section>
      <Article>
        <h1>Running a backup you can trust</h1>
        <p>A backup that nobody has opened is only a guess. The one on this server ran every night for a year, and for nine months of it there was nothing new inside.</p>
        <p>The fix took an evening. Each copy is now opened once, a file is taken out of it, and the two are compared.</p>
        <h2>What runs at night</h2>
        <p>The whole thing is one short function. It keeps seven copies and drops the oldest, so the disk never fills up. Start it by hand with <code>npm run backup</code>.</p>
        <Code file="backup.js" code={code} />
      </Article>
    </section>
    <div className="two">
      <section><h2>Quote</h2><Quote from="From the notes on the home server">The backup ran every night for a year. The disk had been full since March.</Quote></section>
      <section className="stack"><h2>A command and keys</h2><Code code="npm run backup" plain /><p><Keys keys="Ctrl K" /> opens the search.</p></section>
    </div>
    <section><h2>Questions</h2><Folds items={[{ title: 'Where do the copies go?', content: 'To the disk on pi-04, and once a week to a second disk in another room.', open: true }, { title: 'Can I get one file back?', content: 'Yes. Open a backup, find the file and choose Restore.' }, { title: 'What happens when the disk is full?', content: 'The oldest copy goes first, and you get a message.' }]} /></section>
    <section><h2>Panel in the accent</h2><Panel full className="stack"><h3 className="loud">Every copy is checked.</h3><p>The newest one is from last night, and it opened without a fault.</p><div className="row"><Button kind="main">See the copies</Button><Button>Run one now</Button></div></Panel></section>
  </>
}
