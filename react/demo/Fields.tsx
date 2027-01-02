import { ArrowsClockwise, Bell, CalendarBlank, FileArrowDown, FloppyDisk, Gear, GitBranch, Globe, HardDrives, Key, Plus, ShareNetwork, SquaresFour } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { Button, ButtonLink, Checkbox, ColourField, DateField, FileField, Folds, Menu, MenuCheck, MenuChoice, MenuGroup, MenuItem, MenuLine, MenuMore, NumberField, Panel, RadioField, say, SearchSelect, Segments, SelectField, SliderField, Switch, TextField } from '@ananthvk/ui'
import { zones } from './data'
import { Pick } from './Pick'

const later = (ms: number) => new Promise((done) => setTimeout(done, ms))

export function Fields() {
  return <>
    <div className="two">
      <section><h1>Fields</h1><Form /></section>
      <section className="stack"><h2>More fields</h2><More /></section>
    </div>
    <Ways />
    <section><h2>Button</h2><Buttons /></section>
    <section><h2>Menu</h2><Menus /></section>
  </>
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
    <Panel><form className="form" onSubmit={send} noValidate>
      <TextField label="Name" value={name} onValueChange={setName} error={tried && !name && 'Give it a name.'} autoComplete="off" />
      <div className="pair">
        <SelectField label="Group" defaultValue="home" options={[{ value: 'home', label: 'Home' }, { value: 'web', label: 'Websites' }, { value: 'lab', label: 'Experiments' }]} />
        <TextField label="Port" value={port} onValueChange={setPort} inputMode="numeric" error={tried && bad && 'Use 1 to 65535.'} autoComplete="off" />
      </div>
      <TextField label="Memory limit" defaultValue="640" after="MB" inputMode="numeric" hint="It restarts when it goes over this." autoComplete="off" />
      <TextField label="Notes" optional lines={3} placeholder="What is it for?" />
      <div><Checkbox label="Back up every night" defaultChecked /><Switch label="Send alerts" defaultChecked /></div>
      <div className="row"><Button kind="main" type="submit" busy={busy} busyLabel="Saving">Save service</Button><Button onClick={() => { setName('Git server'); setPort('3000') }}>Reset</Button></div>
    </form></Panel>
  )
}

function More() {
  const [colour, setColour] = useState('#F2B566')
  const [limit, setLimit] = useState(60)
  const [tries, setTries] = useState<number | null>(3)
  return <>
    <SearchSelect label="Time zone" defaultValue="lisbon" options={zones} hint="Type a few letters. For long lists." />
    <div className="pair">
      <NumberField label="Copies to keep" defaultValue={7} min={1} max={30} />
      <DateField label="Start on" defaultValue="2027-01-04" min="2027-01-02" />
    </div>
    <SliderField label="Speed limit" value={limit} onValueChange={setLimit} min={10} max={100} step={5} unit=" MB/s" />
    <SliderField label="Corner" defaultValue={13} max={40} unit="px" exact />
    <SliderField label="Start at" defaultValue={870} max={1425} step={15} format={(v) => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`} />
    <Segments label="Period" defaultValue="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
    <Segments label="Sizes" wrap defaultValue="calm" options={[{ value: 'calm', label: 'Calm' }, { value: 'clear', label: 'Clear' }, { value: 'strong', label: 'Strong' }, { value: 'loud', label: 'Loud' }]} />
    <FileField label="Key file" accept=".pem,.pub,.txt" />
    <ColourField label="Label colour" value={colour} onValueChange={setColour} />
    <Folds items={[{ title: 'When a copy fails', now: tries === 1 ? 'Tries once more' : `Tries ${tries ?? 0} more times`, content: <NumberField label="Times to try again" value={tries} onValueChange={setTries} min={0} max={9} /> }]} />
  </>
}

const often = [
  { value: 'night', label: 'Every night', hint: 'At 02:00, when nobody is working.', icon: <ArrowsClockwise weight="duotone" /> },
  { value: 'week', label: 'Every week', hint: 'On Sunday, and it takes less space.', icon: <CalendarBlank weight="duotone" /> },
  { value: 'ask', label: 'Only when I ask', hint: 'You start each one yourself.', icon: <HardDrives weight="duotone" /> },
]
function Ways() {
  return (
    <Pick title="One of a few, all in view" param="radio" options={[
      ['list', 'Plain list', 'Recommended. Nothing around the answers, so a form with several of these stays calm.'],
      ['boxes', 'Boxes', 'Easier to hit, and good when each answer needs a line of explanation.'],
      ['tiles', 'Tiles', 'Side by side with a large icon, for one important choice.'],
    ]}>{(kind) => <div className="narrow"><RadioField key={kind} kind={kind} label="Back up" defaultValue="night" options={kind === 'tiles' ? often : often.map(({ icon: _, ...o }) => o)} /></div>}</Pick>
  )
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
