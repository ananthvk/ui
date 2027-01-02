import { ClockCounterClockwise, Gear, HardDrives, House } from '@phosphor-icons/react'
import { useState } from 'react'
import { AppFrame, Button, Code, Crumbs, Meters, Pages, say, Search, Segments, showShortcuts, SiteHeader, Steps, Tabs, ThemeSwitch, type SearchItem } from '@ananthvk/ui'
import type { Kind } from './Demo'
import { Pick } from './Pick'
import { memory } from './data'

const lists = { side: 'Recommended. It stands beside the page, and the page keeps working, so each key can be tried while reading.', box: 'In the middle, over the page. The list most sites have.', strip: 'Along the bottom. The page stays at its full width.' }

export function Around({ find, setMode, list, setList }: { find: SearchItem[]; setMode: (mode: 'light' | 'dark') => void; list: Kind; setList: (k: Kind) => void }) {
  const [page, setPage] = useState(4)
  const [step, setStep] = useState(1)
  return <>
    <section>
      <h1>Getting around</h1>
      <p className="about">The frame of an app. On a phone its sidebar becomes a bar at the bottom.</p>
      <AppExample />
    </section>
    <section><h2>Top of a website</h2><SiteHeader name="John Smith" label="Example site" home="#home" links={[{ href: '#projects', label: 'Projects' }, { href: '#writing', label: 'Writing' }, { href: '#about', label: 'About' }]} current="#writing" end={<ThemeSwitch onModeChange={setMode} />} /></section>
    <section className="stack">
      <h2>Search</h2>
      <p className="about">Finds pages and does things. It opens with Ctrl K too. This one searches the preview itself.</p>
      <Search items={find} placeholder="Find a component" noKeys />
    </section>
    <section className="stack">
      <h2>Keyboard shortcuts</h2>
      <p className="about">Press ? for the list, C for a new service, or G to see the number of each page in the app above. Every part adds its own keys, so the list is always complete.</p>
      <Segments label="Version of the list" hideLabel value={list} onValueChange={setList} options={[{ value: 'side', label: 'Beside the page' }, { value: 'box', label: 'In the middle' }, { value: 'strip', label: 'Along the bottom' }]} />
      <p>{lists[list]}</p>
      <div className="row"><Button kind="main" keys="C" onClick={() => say('This would open a new service')}>New service</Button><Button keys="R" onClick={() => say('This would restart Git server')}>Restart Git server</Button><Button kind="quiet" onClick={showShortcuts}>Show the shortcuts</Button></div>
    </section>
    <Pick title="Tabs" param="tabs" options={[
      ['line', 'On a line', 'Recommended. The thick line of the design runs under them, and the open one sits on it.'],
      ['folder', 'Folder', 'The open tab is joined to what it shows by one drawn line.'],
      ['solid', 'Solid', 'The open tab is filled, like the switches in the forms.'],
    ]}>{(kind) => <Tabs kind={kind} label="Git server" tabs={[
      { id: 'details', label: 'Details', content: <p>Running since 2 December on pi-04. It restarts by itself when it runs out of memory.</p> },
      { id: 'logs', label: 'Logs', count: 3, content: <Code noCopy plain code={'12:04 Push received\n12:04 Copied 14 files\n12:05 Memory at 612 of 640 MB'} /> },
      { id: 'access', label: 'Access', content: <p>Two people can push. Everyone at home can read.</p> },
    ]} />}</Pick>
    <Pick title="Steps" param="steps" options={[
      ['list', 'Down', 'Recommended. Works at any width and has room for a line of help.'],
      ['line', 'Across', 'One drawn line across the page, for three or four short steps.'],
      ['short', 'Short', 'One line of text and a bar, for a small place such as a dialog.'],
    ]}>{(kind) => <div className="stack wide"><Steps kind={kind} current={step} onStep={setStep} steps={kind === 'list' ? [{ label: 'Choose a folder', hint: 'notes, 1.2 GB' }, { label: 'Connect a server', hint: 'Any computer that is on at night' }, 'Run the first backup'] : ['Choose a folder', 'Connect a server', 'First backup']} /><Button onClick={() => setStep((step + 1) % 4)}>{step === 3 ? 'Start again' : 'Next step'}</Button></div>}</Pick>
    <div className="two">
      <section><h2>Where you are</h2><Crumbs items={[{ label: 'Home', href: '#home' }, { label: 'Services', href: '#services' }, { label: 'Git server' }]} /></section>
      <section><h2>Pages</h2><Pages page={page} pages={12} onPage={setPage} /></section>
    </div>
  </>
}

function AppExample() {
  const [at, setAt] = useState('#overview')
  const links = [{ href: '#overview', label: 'Overview', icon: <House weight="duotone" />, iconOn: <House weight="fill" /> }, { href: '#services', label: 'Services', icon: <HardDrives weight="duotone" />, iconOn: <HardDrives weight="fill" />, count: 2 }, { href: '#backups', label: 'Backups', icon: <ClockCounterClockwise weight="duotone" />, iconOn: <ClockCounterClockwise weight="fill" /> }, { href: '#settings', label: 'Settings', icon: <Gear weight="duotone" />, iconOn: <Gear weight="fill" /> }]
  return (
    <div className="frame">
      <AppFrame inside keys id="example" name="Home server" label="Example app" links={links} current={at} link={(href) => <a href={href} onClick={(e) => { e.preventDefault(); setAt(href) }} />}>
        {at === '#overview'
          ? <div className="stack wide"><h2 className="loud">Git server is almost out of memory.</h2><p>It uses 612 of 640 MB. The others are fine.</p><Button kind="main" onClick={() => say('This is only an example')}>Restart Git server</Button><Meters label="Memory" unit="MB" rows={memory.slice(0, 3)} /></div>
          : <div className="stack"><h2 className="loud">{links.find((l) => l.href === at)!.label}</h2><p>Nothing here in this example.</p></div>}
      </AppFrame>
    </div>
  )
}
