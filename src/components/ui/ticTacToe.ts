export type TicTacToeMark = "X" | "O";
export type TicTacToeCell = TicTacToeMark | null;
export type TicTacToeBoard = TicTacToeCell[];

export type TicTacToeStatus =
  | { type: "playing"; nextMark: TicTacToeMark }
  | { type: "won"; winner: TicTacToeMark }
  | { type: "draw" };

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

export function chooseBotMove(board: TicTacToeBoard): number | null {
  for (const mark of ["O", "X"] as const) {
    for (let index = 0; index < board.length; index += 1) {
      if (board[index] === null && getTicTacToeStatus(playTicTacToeMove(board, index, mark)).type === "won") return index;
    }
  }
  if (board[4] === null) return 4;
  for (const index of [0, 2, 6, 8, 1, 3, 5, 7]) if (board[index] === null) return index;
  return null;
}

export function createTicTacToeBoard(): TicTacToeBoard {
  return Array<TicTacToeCell>(9).fill(null);
}

export function playTicTacToeMove(board: TicTacToeBoard, index: number, mark: TicTacToeMark): TicTacToeBoard {
  if (board[index] !== null || getTicTacToeStatus(board).type !== "playing") {
    return board;
  }

  const nextBoard = [...board];
  nextBoard[index] = mark;
  return nextBoard;
}

export function getTicTacToeStatus(board: TicTacToeBoard): TicTacToeStatus {
  for (const [a, b, c] of WIN_LINES) {
    const mark = board[a];
    if (mark && mark === board[b] && mark === board[c]) {
      return { type: "won", winner: mark };
    }
  }

  if (board.every(Boolean)) {
    return { type: "draw" };
  }

  const xCount = board.filter((cell) => cell === "X").length;
  const oCount = board.filter((cell) => cell === "O").length;
  return { type: "playing", nextMark: xCount <= oCount ? "X" : "O" };
}
