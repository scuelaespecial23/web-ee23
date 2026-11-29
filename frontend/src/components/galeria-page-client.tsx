"use client";

import { Sparkles, Star } from "lucide-react";

import Image from "next/image";
import { onAuthStateChanged } from "firebase/auth";
import { Timestamp, doc, setDoc } from "firebase/firestore";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { GaleriaMiniatura } from "@/components/galeria-miniatura";
import { postAdminAction } from "@/lib/admin-api";
import { esEmailAdmin } from "@/lib/admin-auth";
import { extractCloudinaryPublicId } from "@/lib/cloudinary-utils";
import { auth, db } from "@/lib/firebase";
import { categoriasGaleria, type FotoGaleria } from "@/lib/galeria";

const filtros = ["Todas", ...categoriasGaleria] as const;
type Filtro = (typeof filtros)[number];

type FotoEditForm = {
  id: string;
  titulo: string;
  categoria: FotoGaleria["categoria"];
  descripcion: string;
  src: string;
  publicId: string;
  fecha: string;
  visible: boolean;
};

type Props = {
  initialFotos: FotoGaleria[];
};

export function GaleriaPageClient({ initialFotos }: Props) {
  const [filtro, setFiltro] = useState<Filtro>("Todas");
  const [fotosBase, setFotosBase] = useState<FotoGaleria[]>(initialFotos);
  const visor = useRef<HTMLDialogElement>(null);
  const [fotoActiva, setFotoActiva] = useState<FotoGaleria | null>(null);
  const [esAdmin, setEsAdmin] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [editandoFoto, setEditandoFoto] = useState<FotoEditForm | null>(null);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);

  useEffect(() => {
    setFotosBase(initialFotos);
  }, [initialFotos]);

  const fotos = useMemo(() => {
    if (filtro === "Todas") return fotosBase;
    return fotosBase.filter((foto) => foto.categoria === filtro);
  }, [filtro, fotosBase]);

  const indiceActivo = fotos.findIndex((foto) => foto.id === fotoActiva?.id);
  const cambiarFoto = (paso: number) => {
    if (fotos.length) setFotoActiva(fotos[(indiceActivo + paso + fotos.length) % fotos.length]);
  };

  useEffect(() => {
    const off = onAuthStateChanged(auth, (user) => {
      setEsAdmin(esEmailAdmin(user?.email));
    });

    return () => off();
  }, []);

  const eliminarFoto = async (foto: FotoGaleria) => {
    const confirmado = window.confirm(`Se eliminara la imagen "${foto.titulo}". Esta accion no se puede deshacer.`);
    if (!confirmado) return;

    try {
      setEliminandoId(foto.id);
      await postAdminAction("/api/admin/delete-galeria-item", { id: foto.id });
      setFotosBase((prev) => prev.filter((item) => item.id !== foto.id));
      if (fotoActiva?.id === foto.id) {
        setFotoActiva(null);
      }
      toast.success("Imagen eliminada con exito");
    } catch {
      toast.error("No se pudo eliminar la imagen");
    } finally {
      setEliminandoId(null);
    }
  };

  const abrirEdicion = (foto: FotoGaleria) => {
    setEditandoFoto({
      id: foto.id,
      titulo: foto.titulo,
      categoria: foto.categoria,
      descripcion: foto.descripcion,
      src: foto.src,
      publicId: foto.publicId ?? extractCloudinaryPublicId(foto.src) ?? "",
      fecha: toDateInput(foto.fecha),
      visible: foto.visible,
    });
  };

  const guardarEdicion = async () => {
    if (!editandoFoto) return;
    if (!editandoFoto.titulo.trim() || !editandoFoto.src.trim()) {
      toast.warning("Completa titulo e imagen");
      return;
    }

    try {
      setGuardandoEdicion(true);
      await setDoc(
        doc(db, "galeria", editandoFoto.id),
        {
          titulo: editandoFoto.titulo.trim(),
          categoria: editandoFoto.categoria,
          descripcion: editandoFoto.descripcion.trim(),
          src: editandoFoto.src.trim(),
          urlImagen: editandoFoto.src.trim(),
          publicId: editandoFoto.publicId || extractCloudinaryPublicId(editandoFoto.src) || "",
          fecha: editandoFoto.fecha
            ? Timestamp.fromDate(new Date(`${editandoFoto.fecha}T12:00:00`))
            : Timestamp.now(),
          visible: editandoFoto.visible,
          actualizadoEn: Timestamp.now(),
        },
        { merge: true },
      );

      setFotosBase((prev) =>
        prev.map((item) =>
          item.id === editandoFoto.id
            ? {
                ...item,
                titulo: editandoFoto.titulo.trim(),
                categoria: editandoFoto.categoria,
                descripcion: editandoFoto.descripcion.trim(),
                src: editandoFoto.src.trim(),
                publicId: editandoFoto.publicId || extractCloudinaryPublicId(editandoFoto.src) || "",
                fecha: editandoFoto.fecha ? new Date(`${editandoFoto.fecha}T12:00:00`).toISOString() : item.fecha,
                visible: editandoFoto.visible,
              }
            : item,
        ),
      );

      setEditandoFoto(null);
      toast.success("Imagen actualizada con exito");
    } catch {
      toast.error("No se pudo actualizar la imagen");
    } finally {
      setGuardandoEdicion(false);
    }
  };

  return (
    <main className="page-enter bg-app px-5 py-10 sm:px-8">
      <div className="school-section mx-auto max-w-6xl space-y-7">
        <Star aria-hidden="true" className="school-decoration -top-5 right-0 size-16 rotate-12 text-[#dc9a25] sm:size-24" strokeWidth={1.1} />
        <Sparkles aria-hidden="true" className="school-decoration -bottom-6 left-[32%] size-10 text-[#8d9fdb]" strokeWidth={1.3} />
        <h1 className="text-3xl font-black text-brand-dark sm:text-4xl">Galería institucional</h1>

        <section data-reveal className="flex flex-wrap gap-2">
          {filtros.map((opcion) => (
            <button
              key={opcion}
              type="button"
              onClick={() => setFiltro(opcion)}
              aria-pressed={filtro === opcion}
              className={`chip-hover rounded-full px-4 py-2 text-sm font-semibold transition ${filtro === opcion
                ? "bg-brand-main text-white"
                : "border border-brand-dark/15 bg-surface text-brand-dark hover:bg-brand-dark/5"
                }`}
            >
              {opcion}
            </button>
          ))}
        </section>

        <section className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {!fotos.length && (
            <p className="col-span-full py-8 text-center text-brand-dark/75">
              {filtro === "Todas" ? "Aún no hay fotos publicadas." : "No hay fotos en esta categoría."}
            </p>
          )}
          {fotos.map((foto) => (
            <article
              key={foto.id}
              className="relative"
            >
              {esAdmin ? (
                <>
                  <button
                    type="button"
                    onClick={() => abrirEdicion(foto)}
                    className="chip-hover absolute top-3 right-14 z-10 rounded-full border border-brand-main/50 bg-white/90 p-2 text-brand-main transition hover:bg-brand-main hover:text-white"
                    aria-label={`Editar imagen ${foto.titulo}`}
                    title="Editar imagen"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 20h4l10-10-4-4L4 16v4z" />
                      <path d="M12 6l4 4" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => void eliminarFoto(foto)}
                    disabled={eliminandoId === foto.id}
                    className="chip-hover absolute top-3 right-3 z-10 rounded-full border border-red-400/70 bg-white/90 p-2 text-red-700 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    aria-label={`Eliminar imagen ${foto.titulo}`}
                    title="Eliminar imagen"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                    </svg>
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setFotoActiva(foto);
                  visor.current?.showModal();
                }}
                className="relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl bg-surface"
                aria-label={`Ampliar imagen: ${foto.titulo}`}
              >
                <GaleriaMiniatura foto={foto} />
              </button>
            </article>
          ))}
        </section>
      </div>

      <dialog
        ref={visor}
        aria-label="Visor de fotos"
        className="fixed inset-0 m-auto w-[94vw] max-w-5xl rounded-xl bg-black text-white backdrop:bg-black/85"
        onClose={() => setFotoActiva(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) visor.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") cambiarFoto(-1);
          if (event.key === "ArrowRight") cambiarFoto(1);
        }}
      >
        {fotoActiva && <>
          <div className="flex items-center justify-between px-4 py-2">
            <span aria-live="polite">{indiceActivo + 1} de {fotos.length}</span>
            <button type="button" onClick={() => visor.current?.close()} className="rounded px-3 py-2">Cerrar</button>
          </div>
          <div className="relative h-[68dvh]">
            <Image src={fotoActiva.src} alt={fotoActiva.descripcion.trim() || fotoActiva.titulo} fill sizes="(min-width: 1090px) 1024px, 94vw" className="object-contain" />
          </div>
          {fotos.length > 1 && <div className="flex justify-between px-4 py-2">
            <button type="button" onClick={() => cambiarFoto(-1)} className="rounded px-3 py-2">← Anterior</button>
            <button type="button" onClick={() => cambiarFoto(1)} className="rounded px-3 py-2">Siguiente →</button>
          </div>}
        </>}
      </dialog>

      {editandoFoto ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" onClick={() => setEditandoFoto(null)}>
          <div
            className="w-full max-w-xl rounded-2xl border border-brand-dark/15 bg-surface p-5 shadow-[0_20px_44px_rgba(0,0,0,0.32)]"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="text-xl font-black text-brand-dark">Editar imagen</h3>
            <div className="mt-4 grid gap-3">
              <input value={editandoFoto.titulo} onChange={(e) => setEditandoFoto((p) => (p ? { ...p, titulo: e.target.value } : p))} className="rounded-xl border border-brand-dark/15 bg-white px-3 py-2 text-sm" placeholder="Titulo" />
              <select value={editandoFoto.categoria} onChange={(e) => setEditandoFoto((p) => (p ? { ...p, categoria: e.target.value as FotoGaleria["categoria"] } : p))} className="rounded-xl border border-brand-dark/15 bg-white px-3 py-2 text-sm">
                {categoriasGaleria.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {categoria}
                  </option>
                ))}
              </select>
              <input type="date" value={editandoFoto.fecha} onChange={(e) => setEditandoFoto((p) => (p ? { ...p, fecha: e.target.value } : p))} className="rounded-xl border border-brand-dark/15 bg-white px-3 py-2 text-sm" />
              <input
                value={editandoFoto.src}
                onChange={(e) =>
                  setEditandoFoto((p) =>
                    p
                      ? {
                        ...p,
                        src: e.target.value,
                        publicId: extractCloudinaryPublicId(e.target.value) ?? p.publicId,
                      }
                      : p,
                  )
                }
                className="rounded-xl border border-brand-dark/15 bg-white px-3 py-2 text-sm"
                placeholder="URL de imagen"
              />
              <textarea value={editandoFoto.descripcion} onChange={(e) => setEditandoFoto((p) => (p ? { ...p, descripcion: e.target.value } : p))} className="min-h-24 rounded-xl border border-brand-dark/15 bg-white px-3 py-2 text-sm" placeholder="Descripcion" />
              <label className="flex items-center gap-2 text-sm text-brand-dark">
                <input type="checkbox" checked={editandoFoto.visible} onChange={(e) => setEditandoFoto((p) => (p ? { ...p, visible: e.target.checked } : p))} />
                Visible en galeria
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => void guardarEdicion()} disabled={guardandoEdicion} className="rounded-full bg-brand-main px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-soft disabled:opacity-60">
                {guardandoEdicion ? "Guardando..." : "Guardar cambios"}
              </button>
              <button type="button" onClick={() => setEditandoFoto(null)} className="rounded-full border border-brand-dark/20 px-4 py-2 text-sm font-semibold text-brand-dark transition hover:bg-brand-dark hover:text-white">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function toDateInput(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0] ?? "";
}
