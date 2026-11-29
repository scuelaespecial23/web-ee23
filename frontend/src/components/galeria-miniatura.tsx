import Image from "next/image";

import type { FotoGaleria } from "@/lib/galeria";

export function GaleriaMiniatura({ foto }: { foto: FotoGaleria }) {
  return (
    <Image
      src={foto.src}
      alt={foto.descripcion.trim() || foto.titulo}
      fill
      sizes="(min-width: 1216px) 380px, (min-width: 768px) 33vw, 50vw"
      quality={62}
      className="object-cover"
    />
  );
}
