import { useState } from 'react'
import { Button, Empty, FileField, Guard, LineChart, Loading, Note, Offline, Saved, say, Segments, Switch, Table, TextField, Trouble, useDraft } from '@ananthvk/ui'
import { hours, requests } from './data'

const later = (ms: number) => new Promise((done) => setTimeout(done, ms))
interface Project { name: string; who: string; days: number }
const some: Project[] = [{ name: 'Garden planner', who: '3 people', days: 1 }, { name: 'Reading list', who: 'Only you', days: 4 }, { name: 'Trip to the coast', who: '5 people', days: 12 }]
const states = [
  ['none', 'Nothing yet', 'Says what belongs here and how to begin, and has the button for it.'], ['loading', 'Loading', 'Nothing for the first moment. Then the shapes of what is coming, and nothing jumps when it arrives.'],
  ['slow', 'Slow', 'After ten seconds it admits that it takes long, and offers a way out.'], ['failed', 'Couldn’t load', 'What happened, in plain words, and one button. It also tries by itself when the connection is back.'],
  ['old', 'Update failed', 'What was there stays. Old rows are worth more than none.'], ['offline', 'Offline', 'Nobody has to press anything. It loads once there is a connection.'],
  ['nomatch', 'No match', 'Repeats what was searched, and leads back to everything.'], ['denied', 'No access', 'Says who can help, instead of only closing the door.'],
  ['ended', 'Signed out', 'One way back in.'], ['missing', 'Not found', 'Why that can happen, and a way on.'],
] as const
type State = (typeof states)[number][0]

export function TroublePage() {
  return <>
    <section><h1>When things go wrong</h1><p className="about">The same screen in each of its states. Most of them never show in a demo, and people meet all of them.</p><Screen /></section>
    <section><h2>Saving that fails</h2><p className="about">Write something and save it. Then reload this page: what you wrote is still there.</p><Saving /></section>
    <div className="two">
      <section className="stack"><h2>Losing the connection</h2><Connection /></section>
      <section className="stack"><h2>A part that breaks</h2><p className="about">Only that part is replaced. The rest of the page goes on working.</p><Breaking /></section>
    </div>
    <div className="two">
      <section><h2>Missing numbers</h2><LineChart title="Requests" unit="Per second, last 24 hours" labels={hours} series={[{ name: 'Requests', values: requests.map((v, i) => (i > 8 && i < 13 ? null : v)) }]} /></section>
      <section><h2>No numbers yet</h2><LineChart title="Requests" unit="Per second" labels={[]} series={[]} empty="No requests yet. The first ones show here within a minute." /></section>
    </div>
    <section className="narrow"><h2>A file that doesn’t fit</h2><FileField label="Photo" accept="image/*" maxSize={2} hint="A picture, up to 2 MB. Try a larger one." /></section>
  </>
}

function Screen() {
  const [state, setState] = useState<State>(() => { const s = new URLSearchParams(location.search).get('state'); return states.find(([k]) => k === s)?.[0] ?? 'none' })
  const [rows, setRows] = useState(some)
  const back = async () => { await later(900); setState('full' as State) }
  const now = states.find(([k]) => k === state)
  const table = (more: object) => <Table<Project> title="Projects" level={2} rows={rows} rowKey={(r) => r.name} columns={[{ key: 'name', label: 'Project' }, { key: 'who', label: 'Shared with' }, { key: 'days', label: 'Last change', cell: (r) => (r.days === 1 ? 'Yesterday' : `${r.days} days ago`) }]} {...more} />
  return (
    <div className="stack wide">
      <Segments wrap label="State" value={state} onValueChange={(s) => { setRows(some); setState(s) }} options={states.map(([value, label]) => ({ value, label }))} />
      <p className="about states-about">{now?.[2] ?? 'And this is the same screen when all is well.'}</p>
      <div className="frame states-room" key={state}>
        {state === 'none' ? <Empty level={2} title="No projects yet" text="A project keeps the notes, files and people of one thing together. Start with a name, and add the rest later." example={some.map((r) => r.name)} action={<Button kind="main" onClick={() => { setRows([{ name: 'My first project', who: 'Only you', days: 1 }]); setState('full' as State) }}>Start a project</Button>} />
          : state === 'loading' ? <Loading label="Loading projects" />
          : state === 'slow' ? <Loading label="Loading projects" slowAfter={0} action={<Button onClick={() => setState('failed')}>Stop waiting</Button>} />
          : state === 'failed' ? <Trouble level={2} what="your projects" onRetry={back} details="Request 7f3a-22, 503 from /projects" />
          : state === 'old' ? table({ error: 'The list couldn’t be updated.', onRetry: back })
          : state === 'offline' ? <Trouble level={2} kind="offline" what="your projects" onRetry={back} />
          : state === 'nomatch' ? table({ search: 'Name or person', query: 'kitchen', onQueryChange: () => setState('full' as State) })
          : state === 'denied' ? <Trouble level={2} kind="denied" what="this project" action={<Button kind="main" onClick={() => say('This is only an example')}>Ask for access</Button>} />
          : state === 'ended' ? <Trouble level={2} kind="ended" action={<Button kind="main" onClick={() => setState('full' as State)}>Sign in</Button>} />
          : state === 'missing' ? <Trouble level={2} kind="missing" what="this project" action={<Button kind="main" onClick={() => setState('full' as State)}>See all projects</Button>} />
          : table({})}
      </div>
    </div>
  )
}

function Saving() {
  const draft = useDraft('demo-note')
  const [down, setDown] = useState(true)
  const [state, setState] = useState<'idle' | 'saving' | 'failed' | 'saved'>('idle')
  const [at, setAt] = useState<Date>()
  const [empty, setEmpty] = useState(false)
  const save = async () => {
    if (!draft.value.trim()) return setEmpty(true)
    setState('saving')
    await later(900)
    if (down) return setState('failed')
    draft.clear()
    setAt(new Date())
    setState('saved')
  }
  return (
    <form className="form narrow" noValidate onSubmit={(e) => { e.preventDefault(); void save() }}>
      <Switch label="Let saving fail" checked={down} onCheckedChange={setDown} />
      <TextField label="Note" lines={4} value={draft.value} onValueChange={(v) => { draft.set(v); setEmpty(false); if (state !== 'saving') setState('idle') }} error={empty && 'Write something first.'} hint={draft.restored ? 'Brought back from last time. It was not sent yet.' : 'Kept on this device until it is sent.'} />
      {state === 'failed' && <Note tone="error" title="Your note couldn’t be saved">Nothing you wrote is lost. Check your connection, then save again.</Note>}
      <div className="row"><Button kind="main" type="submit" busy={state === 'saving'} busyLabel="Saving">{state === 'failed' ? 'Save again' : 'Save note'}</Button>{state === 'saved' && <Saved state="saved" {...(at ? { at } : {})} />}</div>
    </form>
  )
}

function Connection() {
  const [off, setOff] = useState(true)
  return <>
    <Switch label="Offline" checked={off} onCheckedChange={setOff} />
    <div className="wide"><Offline offline={off}>You’re offline. 2 changes are kept here and go out once you’re back.</Offline></div>
    <p>What saves by itself says how that went:</p>
    <div className="row saves"><Saved state="saving" /><Saved state="saved" at={new Date(2027, 0, 1, 12, 4)} /><Saved state="kept" /><Saved state="failed" onRetry={() => say('Saved in this example', { tone: 'success' })} /></div>
  </>
}

const Bomb = ({ on }: { on: boolean }) => { if (on) throw new Error('Broken on purpose, for the example'); return <p>This part works.</p> }
function Breaking() {
  const [on, setOn] = useState(false)
  return <>
    <Guard what="the forecast" level={3} small resetKey={String(on)}><Bomb on={on} /></Guard>
    <Button onClick={() => setOn(!on)}>{on ? 'Mend it' : 'Break it'}</Button>
  </>
}
