import { useEffect, useState } from 'react';
import { fetchPokemon, fetchSpecies, spriteUrl } from '../api/pokeapi';
import { Pokemon, PokemonSpecies } from '../api/types';
import { capitalize } from '../utils/capitalize';
import { typeColor } from '../utils/typeColors';

interface Props {
  id: number;
  onClose: () => void;
}

const STAT_BAR_COLORS = ['#278022', '#8b5a1a', '#ff2b14', '#45c7e0', '#ff830a', '#7a4fc9'];

export default function PokemonModal({ id, onClose }: Props) {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [species, setSpecies] = useState<PokemonSpecies | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPokemon(null);
    setSpecies(null);
    setError(null);

    Promise.all([fetchPokemon(id), fetchSpecies(id)])
      .then(([p, s]) => {
        if (!cancelled) {
          setPokemon(p);
          setSpecies(s);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const primaryType = pokemon?.types[0]?.type.name;
  const flavorText = species?.flavor_text_entries
    .find((entry) => entry.language.name === 'en')
    ?.flavor_text.replace(/\f/g, ' ');

  return (
    <div
      className="fixed inset-0 z-30 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-md max-w-lg w-full max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="p-4 rounded-t-md text-white font-bold flex items-center justify-between"
          style={{ backgroundColor: typeColor(primaryType) }}
        >
          <h4>
            #{id} {capitalize(pokemon?.name)}
          </h4>
          <button onClick={onClose} aria-label="Close" className="text-xl leading-none px-2">
            &times;
          </button>
        </div>

        {error && <p className="p-4 text-red-600">{error}</p>}

        {!pokemon && !error && <p className="p-4 text-center">Loading…</p>}

        {pokemon && (
          <div className="p-4">
            <div className="flex justify-center gap-4">
              <img src={spriteUrl(id)} alt={`${pokemon.name} front`} className="h-28 w-28" />
              <img src={spriteUrl(id, true)} alt={`${pokemon.name} back`} className="h-28 w-28" />
            </div>

            <div className="flex gap-1 justify-center my-3">
              {pokemon.types.map((t) => (
                <span
                  key={t.type.name}
                  className="text-white text-sm px-2 py-1 rounded border border-black/20"
                  style={{ backgroundColor: typeColor(t.type.name) }}
                >
                  {capitalize(t.type.name)}
                </span>
              ))}
            </div>

            {flavorText && <p className="text-center mb-3">{flavorText}</p>}

            <div
              className="rounded-md p-3 text-white"
              style={{ backgroundColor: typeColor(primaryType) }}
            >
              <h4 className="font-bold text-center mb-2">Facts</h4>
              <p>Height: {pokemon.height / 10}m</p>
              <p>Weight: {pokemon.weight / 10}kg</p>

              <h4 className="font-bold text-center mt-3 mb-2">Stats</h4>
              <div className="space-y-2">
                {pokemon.stats.map((s, index) => (
                  <div key={s.stat.name}>
                    <p className="text-sm">{capitalize(s.stat.name)}</p>
                    <div className="bg-black/20 rounded h-5 w-full overflow-hidden">
                      <div
                        className="h-full text-xs text-white text-right pr-1"
                        style={{
                          width: `${Math.min((s.base_stat / 200) * 100, 100)}%`,
                          backgroundColor: STAT_BAR_COLORS[index % STAT_BAR_COLORS.length],
                        }}
                      >
                        {s.base_stat}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
