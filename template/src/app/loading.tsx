const larguras = ["62%", "48%", "70%", "54%"];

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Carregando o catálogo" className="min-h-screen bg-fundo">
      <div className="flex flex-col gap-3.5 px-5 pt-[52px] pb-7">
        <div className="h-[26px] w-[180px] rounded-md bg-esqueleto" />
        <div className="h-3.5 w-[130px] rounded bg-esqueleto-2" />
      </div>
      <div className="flex gap-2 border-b border-esqueleto px-5 py-2.5">
        {[84, 72, 110, 60].map((l, i) => (
          <div key={l} style={{ width: l }} className={`h-11 rounded-full ${i === 0 ? "bg-esqueleto" : "bg-esqueleto-2"}`} />
        ))}
      </div>
      <div className="px-5 pt-8">
        <div className="mb-2 h-5 w-24 rounded-[5px] bg-esqueleto" />
        {larguras.map((l) => (
          <div key={l} className="flex flex-col gap-3.5 border-b border-esqueleto-2 py-5">
            <div className="flex gap-4">
              <div className="flex flex-1 flex-col gap-2.5 pt-0.5">
                <div style={{ width: l }} className="h-4 rounded bg-esqueleto" />
                <div className="h-3 w-full rounded bg-esqueleto-2" />
                <div className="h-3 w-[70%] rounded bg-esqueleto-2" />
              </div>
              <div className="size-[88px] shrink-0 rounded-principal bg-esqueleto-2" />
            </div>
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-[120px] rounded bg-esqueleto" />
              <div className="h-11 w-24 rounded-full bg-esqueleto-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
