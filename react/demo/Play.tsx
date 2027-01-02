import { useState } from 'react'
import { Button, GameScreen } from '@ananthvk/ui'

type Cell = 'X' | 'O' | null
const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]] as const
const won = (b: Cell[]) => lines.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d])
const shown: Cell[] = ['O', null, 'X', null, 'X', null, 'O', null, null]

export function Play() {
  const [round, setRound] = useState(0)
  return (
    <section>
      <h1>Game menu</h1>
      <p className="about">It opens in the accent, and the first press eases it to the normal colours.</p>
      <div className="frame tall"><Tic key={round} /></div>
      <Button kind="quiet" onClick={() => setRound(round + 1)}>Show the opening again</Button>
    </section>
  )
}
function Tic() {
  const [board, setBoard] = useState<Cell[] | null>(null)
  const now = board ?? shown, line = board && won(board), full = now.every(Boolean)
  const turn = now.filter(Boolean).length % 2 ? 'O' : 'X'
  const [wins, setWins] = useState(0)
  const start = () => setBoard(Array<Cell>(9).fill(null))
  return (
    <GameScreen inside always title="Tic tac toe" text="Three in a row wins." playing={!!board} best={wins > 0 && `Wins: ${wins}`} says={line ? `${now[line[0]]} won` : full ? 'Nobody won' : `${turn}’s turn`}
      board={<div className="board" role="group" aria-label="Board"><svg viewBox="0 0 300 300" aria-hidden="true"><path d="M100 6V294M200 6V294M6 100H294M6 200H294" /></svg>{now.map((c, i) => {
        const mark = c && <svg viewBox="0 0 100 100" aria-hidden="true">{c === 'X' ? <path d="M14 14 86 86M86 14 14 86" /> : <circle cx="50" cy="50" r="38" />}</svg>
        return board ? <button key={i} type="button" data-past={(line && !(line as readonly number[]).includes(i)) || undefined} aria-label={`Square ${i + 1}, ${c ?? 'empty'}`} onClick={() => { if (c || line) return; const next = now.map((x, j) => (j === i ? turn : x)); setBoard(next); if (won(next)) setWins(wins + 1) }}>{mark}</button> : <span key={i}>{mark}</span>
      })}</div>}>
      {board ? <><Button big kind="main" onClick={start}>{line || full ? 'Play again' : 'Start again'}</Button><Button big onClick={() => setBoard(null)}>Menu</Button></> : <><Button big kind="main" onClick={start}>Play</Button><Button big onClick={start}>Two players</Button></>}
    </GameScreen>
  )
}
