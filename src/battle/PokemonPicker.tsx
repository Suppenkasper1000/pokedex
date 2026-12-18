import { useMemo, useState } from 'react';
import { spriteUrl } from '../api/pokeapi';
import { PokemonListEntry } from '../api/types';
import { capitalize } from '../utils/capitalize';

interface Props {
  title: string;
  pokemon: PokemonListEntry[];
  disabledId?: number;
  onPick: (id: number) => void;
  onBack?: () => void;
}

export default function PokemonPicker({ title, pokemon, disabledId, onPick, onBack }: Props) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, '');
    if (!q) return pokemon;
    return pokemon.filter((p) => p.name.includes(q) || String(p.id) === q);
  }, [pokemon, query]);

  const pickRandom = () => {
    const choices = pokemon.filter((p) => p.id !== disabledId);
    if (choices.length > 0) onPick(choices[Math.floor(Math.random() * choices.length)].id);
  };

  return (
    <section>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <h2 className="text-2xl mr-auto">{title}</h2>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1 border-2 border-slate-900 rounded-md bg-slate-100 hover:bg-white"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={pickRandom}
          className="px-3 py-1 border-2 border-slate-900 rounded-md bg-slate-100 hover:bg-white"
        >
          Random
        </button>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name or number"
          className="px-3 py-1 border-2 border-slate-900 rounded-md bg-white w-56"
        />
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-3">
        {filtered.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={p.id === disabledId}
            onClick={() => onPick(p.id)}
            className="bg-slate-100 border-2 border-slate-900 rounded-md p-1 text-center text-sm hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100"
          >
            <span className="block text-xs text-slate-600">#{p.id}</span>
            <img
              src={spriteUrl(p.id)}
              alt={p.name}
              className="mx-auto h-16 w-16 image-render-pixelated"
              loading="lazy"
            />
            {capitalize(p.name)}
          </button>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-center py-6">No Pokémon found.</p>}
    </section>
  );
}
