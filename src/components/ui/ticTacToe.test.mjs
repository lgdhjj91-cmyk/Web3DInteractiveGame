import assert from "node:assert/strict";
import { chooseBotMove, createTicTacToeBoard, getTicTacToeStatus, playTicTacToeMove } from "./ticTacToe.ts";

let board = createTicTacToeBoard();
assert.deepEqual(getTicTacToeStatus(board), { type: "playing", nextMark: "X" });

board = playTicTacToeMove(board, 0, "X");
board = playTicTacToeMove(board, 3, "O");
board = playTicTacToeMove(board, 1, "X");
board = playTicTacToeMove(board, 4, "O");
board = playTicTacToeMove(board, 2, "X");

assert.deepEqual(getTicTacToeStatus(board), { type: "won", winner: "X" }, "top row wins");
assert.equal(playTicTacToeMove(board, 8, "O"), board, "cannot play after game ends");

const drawBoard = ["X", "O", "X", "X", "O", "O", "O", "X", "X"];
assert.deepEqual(getTicTacToeStatus(drawBoard), { type: "draw" }, "full board without winner is draw");
assert.equal(chooseBotMove(["O", "O", null, "X", "X", null, null, null, null]), 2, "bot takes a win");
assert.equal(chooseBotMove(["X", "X", null, "O", null, null, null, null, null]), 2, "bot blocks player win");
assert.equal(chooseBotMove(["X", null, null, null, null, null, null, null, null]), 4, "bot takes center");
assert.equal(chooseBotMove([null, null, null, null, "X", null, null, null, null]), 0, "bot takes first corner");
