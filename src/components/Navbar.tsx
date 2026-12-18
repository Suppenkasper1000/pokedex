import { NavLink } from 'react-router-dom';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-t-md border-b-2 ${
    isActive ? 'border-slate-900 font-semibold' : 'border-transparent hover:border-slate-400'
  }`;

export default function Navbar() {
  return (
    <nav className="fixed top-0 inset-x-0 z-20 bg-slate-300/95 backdrop-blur border-b border-slate-400">
      <ul className="flex gap-1 px-4 py-1 max-w-5xl mx-auto">
        <li>
          <NavLink to="/" className={linkClass} end>
            Pokedex
          </NavLink>
        </li>
        <li>
          <NavLink to="/battle" className={linkClass}>
            Battle
          </NavLink>
        </li>
        <li>
          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>
        </li>
        <li>
          <NavLink to="/pokesongs" className={linkClass}>
            PokeSongs
          </NavLink>
        </li>
        <li>
          <a
            href="https://pokeapi.co/"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-2 inline-block hover:underline"
          >
            PokeApi
          </a>
        </li>
      </ul>
    </nav>
  );
}
