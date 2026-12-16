export default function About() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="bg-slate-300 rounded-md p-4">
        <h2 className="text-xl font-bold mb-2">Pokedex created by Prof. Oak</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>Built with React, TypeScript, Vite and Tailwind CSS</li>
          <li>
            The Pokemon data comes from the REST interface of{' '}
            <a
              className="underline"
              target="_blank"
              rel="noreferrer"
              href="https://pokeapi.co/"
            >
              PokeApi.co
            </a>
          </li>
          <li>Thanks goes to Ash Ketchum and his lovely Pikachu</li>
        </ul>
      </div>
    </div>
  );
}
