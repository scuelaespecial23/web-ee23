import { GaleriaMiniatura } from "@/components/galeria-miniatura";

import { getFotosGaleriaPublicasServer } from "@/lib/server/galeria-public";

type Props = {
  cantidad?: number;
};

export async function GaleriaPreview({ cantidad = 3 }: Props) {
  let fotos;

  try {
    fotos = await getFotosGaleriaPublicasServer(cantidad);
  } catch {
    fotos = null;
  }

  if (fotos === null) {
    return <article className="rounded-2xl border border-brand-main/25 bg-brand-main/5 p-4 text-sm text-brand-dark">No se pudieron cargar imagenes destacadas.</article>;
  }

  if (!fotos.length) {
    return (
      <article className="rounded-2xl border border-brand-dark/15 bg-surface p-4 text-sm text-brand-dark/80">
        Aun no hay imagenes publicadas en galeria.
      </article>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
      {fotos.map((foto) => (
        <div
          key={foto.id}
          className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface"
        >
          <GaleriaMiniatura foto={foto} />
        </div>
      ))}
    </div>
  );
}
