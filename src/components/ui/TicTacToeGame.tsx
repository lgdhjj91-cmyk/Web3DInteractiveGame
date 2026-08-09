import { useEffect, useMemo, useState } from "react";
import { useQuestStore, getTodayDateKey } from "../../game/questStore";
import { useTicTacToeDailyStore } from "../../store/ticTacToeDailyStore";
import { chooseBotMove, createTicTacToeBoard, getTicTacToeStatus, playTicTacToeMove, type TicTacToeBoard } from "./ticTacToe";

type TicTacToeGameProps = {
  resetLabel: string;
};

export function TicTacToeGame({ resetLabel }: TicTacToeGameProps) {
  const [board, setBoard] = useState<TicTacToeBoard>(() => createTicTacToeBoard());
  const [isBotThinking, setIsBotThinking] = useState(false);
  const dateKey = getTodayDateKey();
  const dailyDate = useTicTacToeDailyStore((state) => state.dateKey);
  const dailyResult = useTicTacToeDailyStore((state) => state.result);
  const complete = useTicTacToeDailyStore((state) => state.complete);
  const awardCoins = useQuestStore((state) => state.awardCoins);
  const status = useMemo(() => getTicTacToeStatus(board), [board]);
  const completedToday = dailyDate === dateKey && dailyResult !== null;
  const statusText = completedToday ? resultText(dailyResult) : status.type === "won" ? (status.winner === "X" ? "You win 2 coins!" : "Bot wins. Try again tomorrow!") : status.type === "draw" ? "Draw. Try again tomorrow!" : isBotThinking ? "Bot is thinking..." : "Your turn";

  useEffect(() => {
    if (completedToday || status.type === "playing") return;
    const result = status.type === "draw" ? "draw" : status.winner === "X" ? "win" : "loss";
    if (complete(dateKey, result) && result === "win") awardCoins(2);
  }, [awardCoins, complete, completedToday, dateKey, status]);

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
            disabled={completedToday || isBotThinking || cell !== null || status.type !== "playing" || status.nextMark !== "X"}
            onClick={() => {
              if (status.type !== "playing") {
                return;
              }
              const playerBoard = playTicTacToeMove(board, index, "X");
              setBoard(playerBoard);
              if (getTicTacToeStatus(playerBoard).type === "playing") {
                setIsBotThinking(true);
                window.setTimeout(() => {
                  setBoard((current) => {
                    const move = chooseBotMove(current);
                    return move === null ? current : playTicTacToeMove(current, move, "O");
                  });
                  setIsBotThinking(false);
                }, 360);
              }
            }}
          >
            {cell}
          </button>
        ))}
      </div>
      <button className="modal-action" type="button" disabled={completedToday} onClick={() => setBoard(createTicTacToeBoard())}>
        {resetLabel}
      </button>
    </div>
  );
}

function resultText(result: "win" | "loss" | "draw") { return result === "win" ? "You win 2 coins!" : result === "loss" ? "Bot wins. Try again tomorrow!" : "Draw. Try again tomorrow!"; }
