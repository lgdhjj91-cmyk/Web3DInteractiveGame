import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  SKY_COURIER_COURSE,
  createSkyCourierState,
  getSkyCourierProgress,
  getSkyCourierRating,
  getSkyCourierTimeBonus,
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
  const [shaking, setShaking] = useState(false);
  const [coinPops, setCoinPops] = useState<Array<{ id: string; x: number; y: number }>>([]);
  const heatingRef = useRef(false);
  const handledWinRef = useRef(false);
  const statusRef = useRef(game.status);
  const prevCollectedRef = useRef<string[]>([]);
  statusRef.current = game.status;

  const setHeating = (next: boolean) => {
    heatingRef.current = next;
    setIsHeating(next);
  };

  const beginFlight = () => {
    handledWinRef.current = false;
    setRewardAmount(null);
    setHeating(false);
    setShaking(false);
    setCoinPops([]);
    prevCollectedRef.current = [];
    setGame((current) => startSkyCourier(current));
  };

  // Game loop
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

  // Keyboard controls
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

  // Screen shake on death
  useEffect(() => {
    if (game.status === "lost") {
      setShaking(true);
      const timeout = setTimeout(() => setShaking(false), 400);
      return () => clearTimeout(timeout);
    }
  }, [game.status]);

  // Coin pop animations
  useEffect(() => {
    if (game.status !== "playing") return;
    const newIds = game.collectedCoinIds.filter((id) => !prevCollectedRef.current.includes(id));
    if (newIds.length > 0) {
      const newPops = newIds.map((id) => {
        const coin = SKY_COURIER_COURSE.coins.find((c) => c.id === id);
        return {
          id,
          x: coin ? courseX(coin.distance, game.distance) : PLAYER_SCREEN_X,
          y: coin ? coin.y * 100 : 50,
        };
      });
      setCoinPops((prev) => [...prev, ...newPops]);
      // Clean up pops after animation
      setTimeout(() => {
        setCoinPops((prev) => prev.filter((p) => !newIds.includes(p.id)));
      }, 600);
    }
    prevCollectedRef.current = game.collectedCoinIds;
  }, [game.collectedCoinIds, game.distance, game.status]);

  // Handle win — reward + record score
  useEffect(() => {
    if (game.status !== "won" || handledWinRef.current) return;
    handledWinRef.current = true;
    const store = useSkyCourierStore.getState();
    const amount = store.claimDailyReward(game.collectedCoinIds.length);
    store.recordScore(game.score);
    if (amount > 0) useQuestStore.getState().awardCoins(amount);
    setRewardAmount(amount);
  }, [game.collectedCoinIds.length, game.score, game.status]);

  const pointerHeat = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeating(true);
  };

  const progress = getSkyCourierProgress(game);
  const bestScore = useSkyCourierStore((s) => s.bestScore);

  return (
    <article className="sky-courier" aria-label="Sky Courier hot air balloon game">
      <header className="sky-courier__hud">
        <div className="sky-courier__route" aria-label={`${Math.round(progress * 100)} percent to finish`}>
          <img src="/game/sky-courier/balloon.webp" alt="" />
          <progress max={1} value={progress} />
          <img src="/game/sky-courier/finish.webp" alt="Finish" />
        </div>
        <div className="sky-courier__score-group">
          <div className="sky-courier__coins"><img src="/game/sky-courier/coin.webp" alt="" /><span>Coins</span><strong>{game.collectedCoinIds.length}</strong></div>
          {game.status === "playing" && game.streak > 0 ? (
            <div className={`sky-courier__streak${game.nearMissFlash > 0 ? " is-near-miss" : ""}`} key={game.streak}>
              <span>×{game.streak}</span>
            </div>
          ) : null}
          {game.status === "playing" ? (
            <div className="sky-courier__score-live"><strong>{game.score}</strong><span>pts</span></div>
          ) : null}
        </div>
      </header>

      <div className={`sky-courier__playfield${shaking ? " is-shaking" : ""}`}>
        <div className="sky-courier__distant-cloud sky-courier__distant-cloud--one" />
        <div className="sky-courier__distant-cloud sky-courier__distant-cloud--two" />

        {/* Wind zones */}
        {SKY_COURIER_COURSE.winds.map((wind) => {
          const leftStart = courseX(wind.startDistance, game.distance);
          const leftEnd = courseX(wind.endDistance, game.distance);
          const width = leftEnd - leftStart;
          if (leftStart > 110 || leftEnd < -10) return null;
          return (
            <div
              className={`sky-courier__wind${wind.force < 0 ? " sky-courier__wind--up" : " sky-courier__wind--down"}`}
              key={wind.id}
              style={{ left: `${leftStart}%`, width: `${Math.max(0, width)}%` }}
            >
              <div className="sky-courier__wind-line" style={{ left: "20%", top: "15%", animationDelay: "0s" }} />
              <div className="sky-courier__wind-line" style={{ left: "50%", top: "45%", animationDelay: "0.4s" }} />
              <div className="sky-courier__wind-line" style={{ left: "80%", top: "75%", animationDelay: "0.2s" }} />
              <div className="sky-courier__wind-line" style={{ left: "35%", top: "65%", animationDelay: "0.6s" }} />
              <div className="sky-courier__wind-line" style={{ left: "65%", top: "25%", animationDelay: "0.8s" }} />
            </div>
          );
        })}

        {/* Gates */}
        {SKY_COURIER_COURSE.gates.map((gate) => (
          <img
            className="sky-courier__gate"
            key={gate.id}
            src="/game/sky-courier/cloud-gate.webp"
            alt="Cloud gate"
            style={{ left: `${courseX(gate.distance, game.distance)}%`, top: `${gate.gapY * 100}%` }}
          />
        ))}

        {/* Coins */}
        {SKY_COURIER_COURSE.coins.map((coin) => game.collectedCoinIds.includes(coin.id) ? null : (
          <img
            className="sky-courier__coin"
            key={coin.id}
            src="/game/sky-courier/coin.webp"
            alt="Coin"
            style={{ left: `${courseX(coin.distance, game.distance)}%`, top: `${coin.y * 100}%` }}
          />
        ))}

        {/* Coin pop animations */}
        {coinPops.map((pop) => (
          <div className="sky-courier__coin-pop" key={`pop-${pop.id}`} style={{ left: `${PLAYER_SCREEN_X}%`, top: `${pop.y}%` }}>
            +{Math.max(1, game.streak) * 25}
          </div>
        ))}

        {/* Finish line */}
        <img
          className="sky-courier__finish"
          src="/game/sky-courier/finish.webp"
          alt="Finish line"
          style={{ left: `${courseX(SKY_COURIER_COURSE.finishDistance, game.distance)}%` }}
        />

        {/* Balloon */}
        <img
          className={`sky-courier__balloon${isHeating ? " is-heating" : ""}${game.nearMissFlash > 0 ? " is-near-miss" : ""}`}
          src="/game/sky-courier/balloon.webp"
          alt="Your blue hot air balloon"
          style={{ top: `${game.balloonY * 100}%` }}
        />

        {/* Result overlay */}
        {game.status !== "playing" ? (
          <div className={`sky-courier__result sky-courier__result--${game.status}`} aria-live="polite">
            {game.status === "ready" ? (
              <>
                <strong>Ready for delivery?</strong>
                <span>Pass every cloud gate and grab the coins.</span>
                <span className="sky-courier__result-tip">⚠ Watch out for wind gusts!</span>
              </>
            ) : null}
            {game.status === "lost" ? (
              <>
                <strong>Oof—soft landing!</strong>
                <span>Keep the balloon inside each cloud ring.</span>
              </>
            ) : null}
            {game.status === "won" ? (
              <>
                <strong className="sky-courier__result-rating">{getSkyCourierRating(game)}</strong>
                <div className="sky-courier__score-breakdown">
                  <div className="sky-courier__score-row"><span>Coins</span><strong>{game.collectedCoinIds.length}/{SKY_COURIER_COURSE.coins.length}</strong></div>
                  <div className="sky-courier__score-row"><span>Best streak</span><strong>×{game.streak}</strong></div>
                  <div className="sky-courier__score-row"><span>Time bonus</span><strong>+{getSkyCourierTimeBonus(game.elapsed)}</strong></div>
                  <div className="sky-courier__score-row sky-courier__score-row--total"><span>Score</span><strong>{game.score}</strong></div>
                  {bestScore > 0 ? <div className="sky-courier__score-row sky-courier__score-row--best"><span>Best</span><strong>{Math.max(bestScore, game.score)}</strong></div> : null}
                </div>
                <span>{rewardAmount === null ? "Counting your delivery…" : rewardAmount > 0 ? `Daily reward +${rewardAmount} coins` : "Daily reward already collected"}</span>
              </>
            ) : null}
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
