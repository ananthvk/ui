import { ArrowsClockwise, Bell, Database, FileArrowDown, FloppyDisk, Gear, GitBranch, Globe, Key, Plus, ShareNetwork, SquaresFour, Trash } from '@phosphor-icons/react'
import { useEffect, useState, type FormEvent } from 'react'
import { ask, Button, ButtonLink, Checkbox, Menu, MenuCheck, MenuChoice, MenuGroup, MenuItem, MenuLine, MenuMore, Messages, Meter, Note, say, SelectField, Status, Switch, Table, TextField, Theme, type Look } from '@ananthvk/ui'

interface Service { id: string; name: string; address: string; state: 'ok' | 'warning' | 'error'; says: string; used: number; of: number; cpu: number; backup: string | null; hours: number }
// Made up, only here to show the parts at work.
const first: Service[] = [
  { id: 'git', name: 'Git server', address: 'git.home', state: 'warning', says: 'Memory almost full', used: 612, of: 640, cpu: 3.8, backup: '2 hours ago', hours: 2 },
  { id: 'web', name: 'Web proxy', address: 'proxy.home', state: 'ok', says: 'Running', used: 38, of: 128, cpu: 1.2, backup: '2 hours ago', hours: 2 },
  { id: 'dns', name: 'DNS', address: 'dns.home', state: 'ok', says: 'Running', used: 82, of: 256, cpu: 0.6, backup: 'Yesterday', hours: 26 },
  { id: 'photos', name: 'Photos', address: 'photos.home', state: 'error', says: 'Stopped', used: 0, of: 1024, cpu: 0, backup: '9 days ago', hours: 216 },
  { id: 'notes', name: 'Notes', address: 'notes.home', state: 'ok', says: 'Running', used: 64, of: 256, cpu: 0.4, backup: 'Yesterday', hours: 26 },
  { id: 'monitor', name: 'Monitoring', address: 'status.home', state: 'ok', says: 'Running', used: 36, of: 256, cpu: 0.3, backup: null, hours: NaN },
  { id: 'music', name: 'Music', address: 'music.home', state: 'ok', says: 'Running', used: 212, of: 512, cpu: 2.1, backup: '3 days ago', hours: 72 },
]
const looks: { id: Look; name: string }[] = [{ id: 'drawn', name: 'Drawn' }, { id: 'fullColour', name: 'Full colour' }, { id: 'annotated', name: 'Annotated' }, { id: 'quiet', name: 'Quiet' }]
const accents = [['#70CFFF', 'Ice blue'], ['#ADBFFF', 'Indigo'], ['#FEA1CA', 'Pink'], ['#F2B566', 'Amber'], ['#84D99C', 'Green'], ['#4CDBD6', 'Teal']] as const

const later = (ms: number) => new Promise((done) => setTimeout(done, ms))

export function Demo() {
  const asked = new URLSearchParams(location.search)
  const [look, setLook] = useState<Look>((asked.get('look') as Look) ?? 'drawn')
  const [accent, setAccent] = useState(asked.get('accent') ?? '#70CFFF')
  const [mode, setMode] = useState<'light' | 'dark'>((asked.get('mode') as 'light') ?? 'light')
  useEffect(() => {
    try { history.replaceState(null, '', `?${new URLSearchParams({ look, accent, mode })}`) } catch { /* Not allowed in every frame. */ }
  }, [look, accent, mode])
  return (
    <Theme design={{ look, accent }} mode={mode} className="demo">
      <header className="bar">
        <strong>@ananthvk/ui</strong>
        <div className="av-segments" role="group" aria-label="Look">{looks.map((l) => <button key={l.id} type="button" aria-pressed={look === l.id} onClick={() => setLook(l.id)}>{l.name}</button>)}</div>
        <div className="accents" role="group" aria-label="Accent">
          {accents.map(([c, n]) => <button key={c} type="button" aria-label={n} title={n} aria-pressed={accent.toUpperCase() === c} onClick={() => setAccent(c)}><i style={{ background: c }} /></button>)}
          <label title="Any colour"><input type="color" aria-label="Any colour" value={accent.toLowerCase()} onChange={(e) => setAccent(e.target.value.toUpperCase())} /></label>
        </div>
        <div className="av-segments" role="group" aria-label="Theme">{(['light', 'dark'] as const).map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'light' ? 'Light' : 'Dark'}</button>)}</div>
      </header>
      <main>
        <Services />
        <div className="two">
          <div><h2>Field</h2><Form /></div>
          <div className="stack"><h2>Message</h2><Talk /></div>
        </div>
        <section><h2>Button</h2><Buttons /></section>
        <section><h2>Menu</h2><Menus /></section>
      </main>
      <Messages />
    </Theme>
  )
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
        extra={<Button kind="main" icon={<Plus weight="bold" />} onClick={() => say('This is only an example, so nothing was added')}>Add service</Button>}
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

function Form() {
  const [name, setName] = useState('Git server')
  const [port, setPort] = useState('70000')
  const [tried, setTried] = useState(true)
  const [busy, setBusy] = useState(false)
  const bad = !(Number.isInteger(Number(port)) && Number(port) > 0 && Number(port) < 65536)
  const send = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (bad || !name) return void document.querySelector<HTMLElement>('.form [aria-invalid="true"]')?.focus()
    setBusy(true)
    await later(1400)
    setBusy(false)
    say('Saved in this example', { tone: 'success' })
  }
  return (
    <form className="form" onSubmit={send} noValidate>
      <TextField label="Name" value={name} onValueChange={setName} error={tried && !name && 'Give it a name.'} autoComplete="off" />
      <div className="pair">
        <SelectField label="Group" defaultValue="home" options={[{ value: 'home', label: 'Home' }, { value: 'web', label: 'Websites' }, { value: 'lab', label: 'Experiments' }]} />
        <TextField label="Port" value={port} onValueChange={setPort} inputMode="numeric" error={tried && bad && 'Use 1 to 65535.'} autoComplete="off" />
      </div>
      <TextField label="Memory limit" defaultValue="640" after="MB" inputMode="numeric" hint="It restarts when it goes over this." autoComplete="off" />
      <TextField label="Notes" optional lines={3} placeholder="What is it for?" />
      <div><Checkbox label="Back up every night" defaultChecked /><Switch label="Send alerts" defaultChecked /></div>
      <div className="row"><Button kind="main" type="submit" busy={busy} busyLabel="Saving">Save service</Button><Button onClick={() => { setName('Git server'); setPort('3000') }}>Reset</Button></div>
    </form>
  )
}

function Talk() {
  const [open, setOpen] = useState(true)
  return <>
    <Note tone="warning" title="Git server is almost out of memory" action={<Button onClick={() => say('The limit is 1 GB now', { undo: () => say('Back to 640 MB') })}>Raise the limit to 1 GB</Button>}>It uses 612 of 640 MB and will restart when it runs out.</Note>
    {open && <Note title="Backups run at 02:00" onClose={() => setOpen(false)}>Choose another time in the settings.</Note>}
    <div className="row">
      <Button onClick={() => say('Backup deleted', { undo: () => say('Backup restored') })}>With undo</Button>
      <Button onClick={() => say('Could not reach photos.home. Check that it is on.', { tone: 'error' })}>Error</Button>
      <Button kind="danger" onClick={async () => { if (await ask({ title: 'Delete this backup?', text: 'The copy from 30 December will be gone for good.', action: 'Delete', safe: 'Keep' })) say('Nothing was deleted, this is an example') }}>Delete backup</Button>
    </div>
  </>
}

function Buttons() {
  return (
    <div className="stack">
      <div className="states">
        {([['main', 'Save'], ['plain', 'Cancel'], ['danger', 'Delete']] as const).map(([k, n]) => [
          <Button key={k} kind={k}>{n}</Button>, <Button key={`${k}f`} kind={k} className="av-focused" tabIndex={-1}>{n}</Button>, <Button key={`${k}b`} kind={k} busy>{n}</Button>, <Button key={`${k}d`} kind={k} disabled>{n}</Button>,
        ])}
        <small>Normal</small><small>Focused</small><small>Working</small><small>Disabled</small>
      </div>
      <div className="row"><Button icon={<FloppyDisk weight="bold" />}>Save a copy</Button><Button iconOnly icon={<Gear weight="bold" />}>Settings</Button><ButtonLink kind="quiet" href="#button">Skip this step</ButtonLink></div>
    </div>
  )
}

function Menus() {
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [ping, setPing] = useState(true)
  return (
    <div className="row">
      <Menu label="New" kind="main" icon={<Plus weight="bold" />}>
        <MenuItem icon={<Globe weight="bold" />} keys="Ctrl J" onClick={() => say('Website')}>Website</MenuItem>
        <MenuItem icon={<GitBranch weight="bold" />} onClick={() => say('Repository')}>Repository</MenuItem>
        <MenuItem icon={<Key weight="bold" />} disabled>Access key</MenuItem>
        <MenuMore label="From a file" icon={<FileArrowDown weight="bold" />}><MenuItem onClick={() => say('JSON')}>JSON</MenuItem><MenuItem onClick={() => say('CSV')}>CSV</MenuItem></MenuMore>
      </Menu>
      <Menu label="View" icon={<SquaresFour weight="bold" />}>
        <MenuChoice label="Show as" value={view} onValueChange={setView} options={[{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }]} />
        <MenuLine />
        <MenuGroup label="Also show"><MenuCheck checked={ping} onCheckedChange={setPing} icon={<Bell weight="bold" />}>Alerts</MenuCheck><MenuCheck icon={<ShareNetwork weight="bold" />}>Network</MenuCheck></MenuGroup>
      </Menu>
    </div>
  )
}
