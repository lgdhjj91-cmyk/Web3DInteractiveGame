import { useMemo, useState } from "react";
import { createTicTacToeBoard, getTicTacToeStatus, playTicTacToeMove, type TicTacToeBoard } from "./ticTacToe";

type TicTacToeGameProps = {
  resetLabel: string;
};

export function TicTacToeGame({ resetLabel }: TicTacToeGameProps) {
  const [board, setBoard] = useState<TicTacToeBoard>(() => createTicTacToeBoard());
  const status = useMemo(() => getTicTacToeStatus(board), [board]);
  const statusText =
    status.type === "won" ? `${status.winner} wins` : status.type === "draw" ? "Draw game" : `${status.nextMark} turn`;

  return (
    <div className="tic-tac-toe">
      <div className="tic-tac-toe__status" aria-live="polite">
        {statusText}
      </div>
      <div className="tic-tac-toe__board" role="grid" aria-label="Tic Tac Toe board">
        {board.map((cell, index) => (
          <button
            key={index}
            className="tic-tac-toe__cell"
            type="button"
            role="gridcell"
            aria-label={`Cell ${index + 1}${cell ? ` ${cell}` : ""}`}
            disabled={cell !== null || status.type !== "playing"}
            onClick={() => {
              if (status.type !== "playing") {
                return;
              }
              setBoard((currentBoard) => playTicTacToeMove(currentBoard, index, status.nextMark));
            }}
          >
            {cell}
          </button>
        ))}
      </div>
      <button className="modal-action" type="button" onClick={() => setBoard(createTicTacToeBoard())}>
        {resetLabel}
      </button>
    </div>
  );
}
