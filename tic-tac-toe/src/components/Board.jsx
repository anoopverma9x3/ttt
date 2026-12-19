import './Board.css'

export default function Board({ squares, winLine, onCellClick, disabled }) {
  return (
    <div className="board-wrap">
      <div className="board">
        {squares.map((val, i) => (
          <Cell key={i} value={val} isWin={winLine.includes(i)} onClick={() => !disabled && onCellClick(i)} />
        ))}
      </div>
    </div>
  )
}

function Cell({ value, isWin, onClick }) {
  return (
    <button
      className={[
        'cell',
        value ? 'cell-filled' : 'cell-empty',
        isWin  ? 'cell-win'   : '',
        value === 'X' ? 'cell-x' : '',
        value === 'O' ? 'cell-o' : '',
      ].join(' ')}
      onClick={onClick}
    >
      {value && <span className="cell-sym">{value === 'X' ? '✕' : '○'}</span>}
      {!value && <span className="cell-hover-glow" />}
    </button>
  )
}
