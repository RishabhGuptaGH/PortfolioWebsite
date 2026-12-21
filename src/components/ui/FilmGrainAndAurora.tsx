export function FilmGrainAndAurora() {
  return (
    <div
      aria-hidden="true"
      className="aurora-canvas pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="aurora-drift absolute -inset-[12%] opacity-80" />
      <div className="film-grain absolute inset-0" />
    </div>
  );
}
