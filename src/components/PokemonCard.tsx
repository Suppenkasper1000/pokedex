import { PokemonListEntry } from '../api/types';
import { spriteUrl } from '../api/pokeapi';
import { capitalize } from '../utils/capitalize';

interface Props {
  pokemon: PokemonListEntry;
  onSelect: (id: number) => void;
}

export default function PokemonCard({ pokemon, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={() => onSelect(pokemon.id)}
      className="bg-slate-100 border-2 border-slate-900 rounded-md w-36 p-2 text-center hover:scale-105 transition-transform"
    >
      <h3 className="font-semibold">#{pokemon.id}</h3>
      <img
        src={spriteUrl(pokemon.id)}
        alt={pokemon.name}
        className="mx-auto h-20 w-20 image-render-pixelated"
        loading="lazy"
      />
      <p className="mt-1">{capitalize(pokemon.name)}</p>
    </button>
  );
}
