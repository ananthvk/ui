'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useDesign } from './ThemeArea.js'

// The opening belongs to one visit. New rounds, restarts and the menu never bring it back.
let opened = false
export interface GameScreenProps {
  title: string
  /** How to win, in one line. */
  text?: ReactNode
  /** The large buttons: <Button big kind="main">Play</Button>. */
  children: ReactNode
  /** The real board, drawn with the lines of the design. */
  board?: ReactNode
  /** A round is going on. The title gets small, and says gets large. */
  playing?: boolean
  /** Whose turn it is, the score or the result. Screen readers hear it when it changes. */
  says?: ReactNode
  /** The best result so far, such as "Best: 24 moves". Leave it out until there is one. */
  best?: ReactNode
  /** Opens filled with the accent, until the first press of a button. The design decides when left out. */
  opening?: boolean
  /** Opens that way each time, such as in an example. */
  always?: boolean
  /** It is only a part of a page. */
  inside?: boolean
}
/** The screen around a game: its start, its menu and its result. What happens on the board is up to the game. */
export function GameScreen({ title, text, children, board, playing, says, best, opening, always, inside }: GameScreenProps) {
  const design = useDesign()
  const wants = opening ?? design?.game.opening ?? true
  const [full, setFull] = useState(true)
  // Known only in the browser, and after the first drawing, so that it is the same page a server makes.
  useEffect(() => { if (opened && !always) setFull(false) }, [always])
  const screen = useRef<HTMLDivElement>(null)
  // The colours are slow only for the opening. A switch to light or dark takes effect at once, as everywhere else.
  const [eases, setEases] = useState(false)
  const begin = () => { if (!always) opened = true; if (wants) setEases(true); setFull(false) }
  useEffect(() => {
    if (!eases) return
    let here = true
    void Promise.allSettled(screen.current!.getAnimations().map((a) => a.finished)).then(() => { if (here) setEases(false) })
    return () => { here = false }
  }, [eases])
  const Title = inside ? 'h2' : 'h1'
  return (
    <div ref={screen} className={`av-game${wants && full ? ' av-full' : ''}`} data-playing={playing || undefined} data-eases={eases || undefined} data-inside={inside || undefined} onClick={(e) => { if (full && (e.target as HTMLElement).closest('button, a')) begin() }}>
      <div className="av-game-in">
        <div className="av-game-words">
          <Title className="av-game-title">{title}</Title>
          <p className="av-game-says" role="status">{playing ? says : text}</p>
          {best && <p className="av-game-best">{best}</p>}
          <div className="av-game-buttons">{children}</div>
        </div>
        {board && <div className="av-game-board">{board}</div>}
      </div>
    </div>
  )
}
