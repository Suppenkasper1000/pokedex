import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Pokedex from './pages/Pokedex';
import About from './pages/About';
import PokeSongs from './pages/PokeSongs';
import Battle from './pages/Battle';

export default function App() {
  return (
    <div className="min-h-screen pb-10 pt-14">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4">
        <Hero />
      </div>
      <Routes>
        <Route path="/" element={<Pokedex />} />
        <Route path="/about" element={<About />} />
        <Route path="/pokesongs" element={<PokeSongs />} />
        <Route path="/battle" element={<Battle />} />
      </Routes>
      <footer className="fixed bottom-0 inset-x-0 bg-slate-300 px-3 py-1 text-sm">
        All rights reserved by Prof. Oak
      </footer>
    </div>
  );
}
