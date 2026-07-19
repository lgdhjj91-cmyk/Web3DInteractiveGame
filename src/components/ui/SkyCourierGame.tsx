import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  SKY_COURIER_COURSE,
  createSkyCourierState,
  getSkyCourierProgress,
  startSkyCourier,
  stepSkyCourier,
  type SkyCourierState,
} from "../../game/skyCourierGame";
import { useQuestStore } from "../../game/questStore";
import { useSkyCourierStore } from "../../store/skyCourierStore";

const VIEW_DISTANCE = 34;
const PLAYER_SCREEN_X = 22;

export function SkyCourierGame() {
  const [game, setGame] = useState<SkyCourierState>(createSkyCourierState);
  const [isHeating, setIsHeating] = useState(false);
  const [rewardAmount, setRewardAmount] = useState<number | null>(null);
  const heatingRef = useRef(false);
  const handledWinRef = useRef(false);
  const statusRef = useRef(game.status);
  statusRef.current = game.status;

  const setHeating = (next: boolean) => {
    heatingRef.current = next;
    setIsHeating(next);
  };

  const beginFlight = () => {
    handledWinRef.current = false;
    setRewardAmount(null);
    setHeating(false);
    setGame((current) => startSkyCourier(current));
  };

  useEffect(() => {
    if (game.status !== "playing") return;
    let frameId = 0;
    let previousTime = performance.now();
    const animate = (time: number) => {
      const delta = (time - previousTime) / 1000;
      previousTime = time;
      setGame((current) => stepSkyCourier(current, delta, heatingRef.current));
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [game.status]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;
      event.preventDefault();
      if (event.repeat) return;
      if (statusRef.current !== "playing") beginFlight();
      setHeating(true);
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;
      event.preventDefault();
      setHeating(false);
    };
    const release = () => setHeating(false);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", release);
    };
  }, []);

  useEffect(() => {
    if (game.status !== "won" || handledWinRef.current) return;
    handledWinRef.current = true;
    const amount = useSkyCourierStore.getState().claimDailyReward(game.collectedCoinIds.length);
    if (amount > 0) useQuestStore.getState().awardCoins(amount);
    setRewardAmount(amount);
  }, [game.collectedCoinIds.length, game.status]);

  const pointerHeat = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeating(true);
  };

  const progress = getSkyCourierProgress(game);

  return (
    <article className="sky-courier" aria-label="Sky Courier hot air balloon game">
      <header className="sky-courier__hud">
        <div className="sky-courier__route" aria-label={`${Math.round(progress * 100)} percent to finish`}>
          <img src="/game/sky-courier/balloon.webp" alt="" />
          <progress max={1} value={progress} />
          <img src="/game/sky-courier/finish.webp" alt="Finish" />
        </div>
        <div className="sky-courier__coins"><img src="/game/sky-courier/coin.webp" alt="" /><span>Coins</span><strong>{game.collectedCoinIds.length}</strong></div>
      </header>

      <div className="sky-courier__playfield">
        <div className="sky-courier__distant-cloud sky-courier__distant-cloud--one" />
        <div className="sky-courier__distant-cloud sky-courier__distant-cloud--two" />
        {SKY_COURIER_COURSE.gates.map((gate) => (
          <img
            className="sky-courier__gate"
            key={gate.id}
            src="/game/sky-courier/cloud-gate.webp"
            alt="Cloud gate"
            style={{ left: `${courseX(gate.distance, game.distance)}%`, top: `${gate.gapY * 100}%` }}
          />
        ))}
        {SKY_COURIER_COURSE.coins.map((coin) => game.collectedCoinIds.includes(coin.id) ? null : (
          <img
            className="sky-courier__coin"
            key={coin.id}
            src="/game/sky-courier/coin.webp"
            alt="Coin"
            style={{ left: `${courseX(coin.distance, game.distance)}%`, top: `${coin.y * 100}%` }}
          />
        ))}
        <img
          className="sky-courier__finish"
          src="/game/sky-courier/finish.webp"
          alt="Finish line"
          style={{ left: `${courseX(SKY_COURIER_COURSE.finishDistance, game.distance)}%` }}
        />
        <img
          className={`sky-courier__balloon${isHeating ? " is-heating" : ""}`}
          src="/game/sky-courier/balloon.webp"
          alt="Your blue hot air balloon"
          style={{ top: `${game.balloonY * 100}%` }}
        />

        {game.status !== "playing" ? (
          <div className={`sky-courier__result sky-courier__result--${game.status}`} aria-live="polite">
            {game.status === "ready" ? <><strong>Ready for delivery?</strong><span>Pass every cloud gate and grab the coins.</span></> : null}
            {game.status === "lost" ? <><strong>Oof—soft landing!</strong><span>Keep the balloon inside each cloud ring.</span></> : null}
            {game.status === "won" ? <><strong>You made it!</strong><span>{rewardAmount === null ? "Counting your delivery…" : rewardAmount > 0 ? `Daily reward +${rewardAmount} coins` : "Daily reward already collected"}</span></> : null}
            <button type="button" onClick={beginFlight}>{game.status === "ready" ? "Start flight" : "Fly again"}</button>
          </div>
        ) : null}
      </div>

      <footer className="sky-courier__controls">
        <p>Hold to rise · Release to float</p>
        <button
          className={isHeating ? "is-heating" : ""}
          type="button"
          aria-pressed={isHeating}
          onPointerDown={pointerHeat}
          onPointerUp={() => setHeating(false)}
          onPointerCancel={() => setHeating(false)}
          onLostPointerCapture={() => setHeating(false)}
          disabled={game.status !== "playing"}
        >
          <strong>HEAT</strong><span>Space</span>
        </button>
      </footer>
    </article>
  );
}

function courseX(itemDistance: number, playerDistance: number) {
  return PLAYER_SCREEN_X + ((itemDistance - playerDistance) / VIEW_DISTANCE) * (100 - PLAYER_SCREEN_X);
}
