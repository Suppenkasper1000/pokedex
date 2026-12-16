import { useEffect, useState } from 'react';
import { spriteUrl } from '../api/pokeapi';

const SPRITE_COUNT = 151;

export default function Hero() {
  const [id, setId] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setId((current) => (current % SPRITE_COUNT) + 1);
    }, 500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-slate-300 border-2 border-slate-900 mt-4 rounded-md py-6 text-center">
      <h2 className="text-2xl mb-4">Pokedex powered by Prof. Oak</h2>
      <img
        src={spriteUrl(id)}
        alt="Pokemon sprite"
        className="mx-auto h-32 w-32 image-render-pixelated"
      />
    </div>
  );
}
