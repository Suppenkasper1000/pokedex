export default function PokeSongs() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-4">
      <iframe
        className="w-full aspect-video"
        src="https://www.youtube.com/embed/LUlZ5n0cyak"
        title="Pokemon song 1"
        allowFullScreen
      />
      <iframe
        className="w-full aspect-video"
        src="https://www.youtube.com/embed/O70KWYMK8kw"
        title="Pokemon song 2"
        allowFullScreen
      />
    </div>
  );
}
