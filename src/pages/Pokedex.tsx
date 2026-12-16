import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchPokemonList } from '../api/pokeapi';
import { PokemonListEntry } from '../api/types';
import PokemonCard from '../components/PokemonCard';
import PokemonModal from '../components/PokemonModal';

const PAGE_SIZE = 20;

export default function Pokedex() {
  const [pokemonList, setPokemonList] = useState<PokemonListEntry[]>([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);

  const loadMore = useCallback(() => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    fetchPokemonList(offset, PAGE_SIZE)
      .then((entries) => {
        setPokemonList((current) => [...current, ...entries]);
        setOffset((current) => current + PAGE_SIZE);
      })
      .catch((err) => setError(err.message))
      .finally(() => {
        loadingRef.current = false;
        setLoading(false);
      });
  }, [offset]);

  useEffect(() => {
    loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: '400px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div className="max-w-5xl mx-auto px-4 pb-16">
      {error && <p className="text-center text-red-600 my-4">{error}</p>}

      <div className="flex flex-wrap justify-center gap-4 mt-6">
        {pokemonList.map((p) => (
          <PokemonCard key={p.id} pokemon={p} onSelect={setSelectedId} />
        ))}
      </div>

      <div ref={sentinelRef} className="h-10" />
      {loading && <p className="text-center py-4">Loading more Pokémon…</p>}

      {selectedId !== null && (
        <PokemonModal id={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
