import { useCallback, useEffect, useRef, useState } from 'react';
import { spriteUrl } from '../api/pokeapi';
import { typeColor } from '../utils/typeColors';
import {
  BattleEvent,
  Fighter,
  LEVEL,
  Side,
  displayName,
  hasUsableMoves,
  playRound,
} from './engine';

const STEP_MS = 1100;

interface Props {
  player: Fighter;
  foe: Fighter;
  onRematch: () => void;
  onNewBattle: () => void;
}

function hpColor(ratio: number): string {
  if (ratio > 0.5) return 'bg-green-500';
  if (ratio > 0.2) return 'bg-yellow-400';
  return 'bg-red-500';
}

function StatusPanel({ fighter, hp, side }: { fighter: Fighter; hp: number; side: Side }) {
  const ratio = hp / fighter.maxHp;
  return (
    <div className="bg-slate-100 border-2 border-slate-900 rounded-md px-3 py-2 w-60 shadow-[3px_3px_0_0_#0f172a]">
      <div className="flex items-baseline justify-between">
        <span className="font-semibold">{displayName(fighter, side)}</span>
        <span className="text-sm">Lv{LEVEL}</span>
      </div>
      <div className="flex gap-1 my-1">
        {fighter.types.map((t) => (
          <span
            key={t}
            className="text-[10px] uppercase text-white px-1.5 rounded"
            style={{ backgroundColor: typeColor(t) }}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold">HP</span>
        <div className="flex-1 h-2.5 bg-slate-300 border border-slate-900 rounded-full overflow-hidden">
          <div
            className={`h-full ${hpColor(ratio)} transition-all duration-700 ease-out`}
            style={{ width: `${ratio * 100}%` }}
          />
        </div>
      </div>
      {side === 'player' && (
        <div className="text-right text-sm tabular-nums">
          {hp} / {fighter.maxHp}
        </div>
      )}
    </div>
  );
}

export default function BattleField({ player, foe, onRematch, onNewBattle }: Props) {
  const [hp, setHp] = useState({ player: player.hp, foe: foe.hp });
  const [message, setMessage] = useState(`A wild challenger appears: ${foe.label}!`);
  const [busy, setBusy] = useState(true);
  const [winner, setWinner] = useState<Side | null>(null);
  const [fainted, setFainted] = useState<Side | null>(null);
  const [lunge, setLunge] = useState<Side | null>(null);
  const [hit, setHit] = useState<Side | null>(null);
  const [, forceRender] = useState(0);
  const timers = useRef<number[]>([]);

  const schedule = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => {
    schedule(() => {
      setMessage(`Go, ${player.label}!`);
      schedule(() => {
        setMessage(`What will ${player.label} do?`);
        setBusy(false);
      }, STEP_MS);
    }, STEP_MS);
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playEvents = useCallback(
    (events: BattleEvent[]) => {
      events.forEach((event, i) => {
        schedule(() => {
          setMessage(event.text);
          setLunge(event.attacker ?? null);
          if (event.target && event.hp !== undefined) {
            const target = event.target;
            const newHp = event.hp;
            setHit(target);
            setHp((current) => ({ ...current, [target]: newHp }));
          } else {
            setHit(null);
          }
          if (event.fainted) setFainted(event.fainted);
        }, i * STEP_MS);
      });

      schedule(() => {
        setLunge(null);
        setHit(null);
        if (player.hp === 0 || foe.hp === 0) {
          const won: Side = foe.hp === 0 ? 'player' : 'foe';
          setWinner(won);
          setMessage(
            won === 'player'
              ? `You won! ${player.label} is the champion of this arena.`
              : `${player.label} is out of strength. You lost this time…`,
          );
        } else {
          setMessage(`What will ${player.label} do?`);
          setBusy(false);
        }
        forceRender((n) => n + 1);
      }, events.length * STEP_MS);
    },
    [player, foe],
  );

  const choose = (moveIndex: number) => {
    if (busy || winner) return;
    setBusy(true);
    playEvents(playRound(player, foe, moveIndex));
  };

  const outOfMoves = !hasUsableMoves(player);

  const spriteClass = (side: Side) =>
    [
      'image-render-pixelated select-none transition-all duration-500',
      fainted === side ? 'opacity-0 translate-y-8' : '',
      lunge === side ? (side === 'player' ? 'battle-lunge-player' : 'battle-lunge-foe') : '',
      hit === side ? 'battle-hit' : '',
    ].join(' ');

  return (
    <section className="max-w-3xl mx-auto">
      <div className="relative h-80 sm:h-96 rounded-md border-2 border-slate-900 overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-lime-200">
        {/* Foe side */}
        <div className="absolute top-4 left-4">
          <StatusPanel fighter={foe} hp={hp.foe} side="foe" />
        </div>
        <div className="absolute top-10 right-6 sm:right-16 flex flex-col items-center">
          <img src={spriteUrl(foe.id)} alt={foe.label} className={`h-32 w-32 sm:h-40 sm:w-40 ${spriteClass('foe')}`} />
          <div className="-mt-6 h-6 w-36 rounded-[50%] bg-lime-700/30" />
        </div>

        {/* Player side */}
        <div className="absolute bottom-2 left-4 sm:left-16 flex flex-col items-center">
          <img
            src={spriteUrl(player.id, true)}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = spriteUrl(player.id);
            }}
            alt={player.label}
            className={`h-36 w-36 sm:h-44 sm:w-44 ${spriteClass('player')}`}
          />
          <div className="-mt-8 h-6 w-40 rounded-[50%] bg-lime-700/30" />
        </div>
        <div className="absolute bottom-6 right-4">
          <StatusPanel fighter={player} hp={hp.player} side="player" />
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="bg-white border-2 border-slate-900 rounded-md p-4 min-h-[6rem] text-lg shadow-[3px_3px_0_0_#0f172a]" aria-live="polite">
          {message}
        </div>

        {winner ? (
          <div className="flex sm:flex-col gap-2">
            <button type="button" onClick={onRematch} className="flex-1 px-4 py-2 border-2 border-slate-900 rounded-md bg-slate-100 hover:bg-white font-semibold">
              Rematch
            </button>
            <button type="button" onClick={onNewBattle} className="flex-1 px-4 py-2 border-2 border-slate-900 rounded-md bg-slate-100 hover:bg-white font-semibold">
              New battle
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:w-80">
            {outOfMoves ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => choose(-1)}
                className="col-span-2 px-3 py-2 border-2 border-slate-900 rounded-md bg-slate-500 text-white disabled:opacity-50"
              >
                Struggle
              </button>
            ) : (
              player.moves.map((move, i) => (
                <button
                  key={move.name}
                  type="button"
                  disabled={busy || move.pp === 0}
                  onClick={() => choose(i)}
                  className="px-2 py-1.5 border-2 border-slate-900 rounded-md text-white text-left hover:brightness-110 disabled:opacity-50 disabled:hover:brightness-100"
                  style={{ backgroundColor: typeColor(move.type) }}
                >
                  <span className="block font-semibold leading-tight drop-shadow">{move.label}</span>
                  <span className="flex justify-between text-xs drop-shadow">
                    <span className="uppercase">{move.type}</span>
                    <span>
                      PP {move.pp}/{move.maxPp}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
