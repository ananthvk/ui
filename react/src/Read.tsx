'use client'
import { Fragment, useEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import { CloseIcon, CopyIcon, DownIcon, ErrorIcon, SuccessIcon, WarningIcon, CheckIcon } from './icons.js'

const join = (a: string, b?: string) => (b ? `${a} ${b}` : a)

/** A quiet surface, for a form or the one thing that needs something done. full fills it with the accent. Not for every group of things. */
export const Panel = ({ full, className, ...rest }: ComponentPropsWithRef<'div'> & { full?: boolean }) => <div {...rest} className={join(full ? 'av-panel av-full' : 'av-panel', className)} />
/** Long text, such as a blog post, in the article font. Everything inside is plain HTML: p, h2, ul, blockquote, pre. */
export const Article = ({ className, ...rest }: ComponentPropsWithRef<'article'>) => <article {...rest} className={join('av-article', className)} />
/** Words that deserve more room, and whose they are. */
export const Quote = ({ from, children }: { from?: ReactNode; children: ReactNode }) => <figure className="av-quote"><blockquote>{children}</blockquote>{from && <figcaption>{from}</figcaption>}</figure>
/** Keys to press: <Keys keys="Ctrl K" />. */
export const Keys = ({ keys }: { keys: string }) => <span className="av-keys">{keys.split(' ').map((k, i) => <Fragment key={i}>{i > 0 && ' '}<kbd>{k}</kbd></Fragment>)}</span>

const signs = { success: <SuccessIcon />, warning: <WarningIcon />, error: <ErrorIcon /> }
/** A short label on a thing. With a tone it says how the thing is. With onRemove it can be taken off. */
export const Tag = ({ tone, icon, onRemove, children }: { tone?: 'success' | 'warning' | 'error'; icon?: ReactNode; onRemove?: () => void; children: string }) => (
  <span className={tone ? `av-tag av-${tone}` : 'av-tag'} data-removes={onRemove ? '' : undefined}>{icon ?? (tone && signs[tone])}{children}{onRemove && <button type="button" aria-label={`Remove ${children}`} onClick={onRemove}><CloseIcon /></button>}</span>
)

export interface Fold { title: string; content: ReactNode; /** Open from the start. */ open?: boolean; /** What is set inside, such as "13 and 8 px". Shown under the title while it is closed. */ now?: ReactNode }
/** Answers, or settings few people need, that open one by one. They are plain HTML, so they open without scripts, and the browser finds words inside closed ones. */
export const Folds = ({ items, one }: { items: readonly Fold[]; /** Opening one closes the others. Needs a name that no other group on the page has. */ one?: string }) => (
  <div className="av-folds">{items.map((f) => <details key={f.title} open={f.open} name={one}><summary><span>{f.title}{f.now != null && <span className="av-fold-now">{f.now}</span>}</span><span className="av-caret"><DownIcon /></span></summary><div>{f.content}</div></details>)}</div>
)

// Enough for the common languages. For more, give the output of any highlighter as children and use the --code- colours.
const bits = /(\/\/.*|\/\*[\s\S]*?\*\/|^\s*#(?![0-9a-fA-F]{3,8}\b).*|<!--[\s\S]*?-->)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(export|import|from|async|await|function|const|let|var|if|else|for|while|return|switch|case|break|continue|new|class|extends|interface|type|try|catch|finally|throw|def|elif|lambda|in|not|and|or|pass|with|as|fn|pub|struct|enum|impl|match|use|mod|mut|func|package|defer|go|auto|void|static|public|private)\b|(?<![\w#-])(\d+(?:\.\d+)?|true|false|null|None|True|False|undefined)\b|([A-Za-z_$][\w$]*)(?=\()/gm
const kinds = ['comment', 'string', 'keyword', 'number', 'name']
/** Colours code with the code colours of the design. */
export function paintCode(code: string): ReactNode[] {
  const out: ReactNode[] = []
  let at = 0
  for (const m of code.matchAll(bits)) {
    out.push(code.slice(at, m.index), <span key={m.index} className={`av-code-${kinds[m.slice(1).findIndex((g) => g !== undefined)]}`}>{m[0]}</span>)
    at = m.index + m[0].length
  }
  return [...out, code.slice(at)]
}
export interface CodeProps {
  code: string
  /** The name of the file, or "Terminal". */
  file?: string
  /** Leaves out the button that copies it. */
  noCopy?: boolean
  /** One colour only, such as for output. */
  plain?: boolean
  /** The same code, already coloured by something else. */
  children?: ReactNode
}
/** A block of code. */
export function Code({ code, file, noCopy, plain, children }: CodeProps) {
  const [said, setSaid] = useState<'Copied' | 'Could not copy' | ''>('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = () => {
    const say = (w: typeof said) => { setSaid(w); clearTimeout(timer.current); timer.current = setTimeout(() => setSaid(''), 2500) }
    Promise.resolve().then(() => navigator.clipboard.writeText(code)).then(() => say('Copied'), () => say('Could not copy'))
  }
  return (
    <figure className="av-code" data-file={file ? '' : undefined}>
      {file && <figcaption>{file}</figcaption>}
      {!noCopy && <button type="button" className="av-code-copy" aria-label={said || `Copy ${file ?? 'the code'}`} onClick={copy}>{said === 'Copied' ? <CheckIcon /> : <CopyIcon />}<span>{said || 'Copy'}</span></button>}
      <span className="av-hidden" role="status">{said}</span>
      <pre tabIndex={0} role="group" aria-label={file ?? 'Code'}><code>{children ?? (plain ? code : paintCode(code))}</code></pre>
    </figure>
  )
}
