import { useEffect, useState } from 'react';
import { fetchPokemonList } from '../api/pokeapi';
import { PokemonListEntry } from '../api/types';
import BattleField from '../battle/BattleField';
import PokemonPicker from '../battle/PokemonPicker';
import { Fighter, loadFighter } from '../battle/engine';

const ROSTER_SIZE = 151;

type Step =
  | { kind: 'pick-player' }
  | { kind: 'pick-foe'; playerId: number }
  | { kind: 'loading'; playerId: number; foeId: number }
  | { kind: 'battle'; player: Fighter; foe: Fighter; round: number };

function fresh(fighter: Fighter): Fighter {
  return { ...fighter, hp: fighter.maxHp, moves: fighter.moves.map((m) => ({ ...m, pp: m.maxPp })) };
}

export default function Battle() {
  const [roster, setRoster] = useState<PokemonListEntry[]>([]);
  const [step, setStep] = useState<Step>({ kind: 'pick-player' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPokemonList(0, ROSTER_SIZE)
      .then(setRoster)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (step.kind !== 'loading') return;
    let cancelled = false;
    setError(null);
    Promise.all([loadFighter(step.playerId), loadFighter(step.foeId)])
      .then(([player, foe]) => {
        if (!cancelled) setStep({ kind: 'battle', player, foe, round: 0 });
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setStep({ kind: 'pick-foe', playerId: step.playerId });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [step]);

  return (
    <div className="max-w-5xl mx-auto px-4 pb-16 mt-6">
      {error && <p className="text-center text-red-600 my-4">{error}</p>}

      {step.kind === 'pick-player' && (
        <PokemonPicker
          title="Battle arena: choose your Pokémon"
          pokemon={roster}
          onPick={(playerId) => setStep({ kind: 'pick-foe', playerId })}
        />
      )}

      {step.kind === 'pick-foe' && (
        <PokemonPicker
          title="Now choose your opponent"
          pokemon={roster}
          disabledId={step.playerId}
          onBack={() => setStep({ kind: 'pick-player' })}
          onPick={(foeId) => setStep({ kind: 'loading', playerId: step.playerId, foeId })}
        />
      )}

      {step.kind === 'loading' && <p className="text-center py-16 text-xl">Preparing the arena…</p>}

      {step.kind === 'battle' && (
        <BattleField
          key={step.round}
          player={step.player}
          foe={step.foe}
          onRematch={() =>
            setStep({
              kind: 'battle',
              player: fresh(step.player),
              foe: fresh(step.foe),
              round: step.round + 1,
            })
          }
          onNewBattle={() => setStep({ kind: 'pick-player' })}
        />
      )}
    </div>
  );
}
