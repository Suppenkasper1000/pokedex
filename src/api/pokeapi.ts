import { Pokemon, PokemonListEntry, PokemonSpecies } from './types';

const BASE_URL = 'https://pokeapi.co/api/v2/pokemon/';
const SPECIES_URL = 'https://pokeapi.co/api/v2/pokemon-species/';

function idFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

export async function fetchPokemonList(offset: number, limit = 20): Promise<PokemonListEntry[]> {
  const res = await fetch(`${BASE_URL}?offset=${offset}&limit=${limit}`);
  if (!res.ok) throw new Error(`Failed to load pokemon list (${res.status})`);
  const data = await res.json();
  return (data.results as { name: string; url: string }[]).map((entry) => ({
    ...entry,
    id: idFromUrl(entry.url),
  }));
}

export async function fetchPokemon(id: number): Promise<Pokemon> {
  const res = await fetch(`${BASE_URL}${id}`);
  if (!res.ok) throw new Error(`Failed to load pokemon ${id} (${res.status})`);
  return res.json();
}

export async function fetchSpecies(id: number): Promise<PokemonSpecies> {
  const res = await fetch(`${SPECIES_URL}${id}`);
  if (!res.ok) throw new Error(`Failed to load species ${id} (${res.status})`);
  return res.json();
}

export function spriteUrl(id: number, back = false): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${back ? 'back/' : ''}${id}.png`;
}
