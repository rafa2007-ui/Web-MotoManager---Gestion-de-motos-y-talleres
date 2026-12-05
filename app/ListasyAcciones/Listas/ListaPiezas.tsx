
"use client";

import Link from "next/link";
import { eliminarPieza } from "../Acciones/accionesPiezas";

type Pieza = {
    id_pieza: number;
    nombre: string | null;
    marca: string | null;
    modelo: string | null;
    categoria: string | null;
    descripcion: string | null;
    precio: number | null;
    stock: number | null;
    matriculas_motos: string[];
};

export default function ListaPiezas({
    piezas,
}: {
    piezas: Pieza[];
}) {
    const totalStock = piezas.reduce(
        (total, pieza) => total + (pieza.stock ?? 0),
        0
    );

    return (
        <main className="min-h-screen bg-[#101214] px-5 py-10 text-white md:px-10">
            <div className="mx-auto max-w-7xl">

                <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <div>
                        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-orange-500">
                            MotoManager
                        </p>
                        <h1 className="text-4xl font-bold">
                            Gestión de piezas
                        </h1>
                        <p className="mt-2 text-gray-400">
                            Administra las piezas del inventario de motos.
                        </p>
                    </div>

                    <Link
                        href="/piezas/crear"
                        className="rounded-xl bg-orange-500 px-6 py-3 text-center font-bold text-black transition hover:bg-orange-400"
                    >
                        + Añadir pieza
                    </Link>
                </div>

                {/* ESTADÍSTICAS */}
                <div className="mb-8 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#292d30] bg-[#1b1e20] p-6">
                        <p className="text-sm text-gray-400">Total de piezas</p>
                        <p className="mt-2 text-3xl font-bold text-orange-500">
                            {piezas.length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#292d30] bg-[#1b1e20] p-6">
                        <p className="text-sm text-gray-400">Unidades en stock</p>
                        <p className="mt-2 text-3xl font-bold">{totalStock}</p>
                    </div>

                    <div className="rounded-2xl border border-[#292d30] bg-[#1b1e20] p-6">
                        <p className="text-sm text-gray-400">Categorías</p>
                        <p className="mt-2 text-3xl font-bold">
                            {new Set(
                                piezas.map((pieza) => pieza.categoria).filter(Boolean)
                            ).size}
                        </p>
                    </div>
                </div>

                {/* LISTADO */}
                {piezas.length === 0 ? (
                    <div className="rounded-2xl border border-[#292d30] bg-[#1b1e20] p-12 text-center">
                        <h2 className="text-xl font-bold">
                            Todavía no hay piezas
                        </h2>
                        <p className="mt-2 text-gray-400">
                            Añade tu primera pieza al inventario.
                        </p>
                    </div>
                ) : (
                    <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {piezas.map((pieza) => (
                            <article
                                key={pieza.id_pieza}
                                className="flex h-full min-h-[510px] flex-col rounded-2xl border border-[#292d30] bg-[#1b1e20] p-6 transition hover:border-orange-500/60"
                            >
                                {/* IDENTIFICACIÓN */}
                                <div className="mb-4 flex justify-between gap-3">
                                    <span className="rounded-lg bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-500">
                                        ID: {pieza.id_pieza}
                                    </span>
                                    <span className="rounded-lg bg-[#292d30] px-3 py-1 text-xs text-gray-300">
                                        {pieza.categoria || "Sin categoría"}
                                    </span>
                                </div>

                                {/* INFORMACIÓN */}
                                <h2 className="text-xl font-bold">
                                    {pieza.nombre || "Pieza sin nombre"}
                                </h2>

                                <p className="mt-1 min-h-6 text-sm text-gray-400">
                                    {pieza.marca || "Sin marca"}
                                    {pieza.modelo ? ` · ${pieza.modelo}` : ""}
                                </p>

                                <p className="mt-4 min-h-[72px] text-sm text-gray-400">
                                    {pieza.descripcion || "Sin descripción"}
                                </p>

                                {/* PRECIO Y STOCK */}
                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-[#101214] p-3">
                                        <p className="text-xs text-gray-500">Precio</p>
                                        <p className="mt-1 font-bold text-orange-500">
                                            {pieza.precio !== null
                                                ? `${pieza.precio.toFixed(2)} €`
                                                : "No indicado"}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-[#101214] p-3">
                                        <p className="text-xs text-gray-500">Stock</p>
                                        <p className="mt-1 font-bold">
                                            {pieza.stock ?? 0} unidades
                                        </p>
                                    </div>
                                </div>

                                {/* MOTOS ASOCIADAS */}
                                <div className="mt-5 min-h-[105px] border-t border-[#34393d] pt-4">
                                    <p className="mb-2 text-xs font-bold uppercase text-gray-500">
                                        Motos asociadas
                                    </p>

                                    {pieza.matriculas_motos.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {pieza.matriculas_motos.map((matricula) => (
                                                <span
                                                    key={matricula}
                                                    className="rounded-md bg-[#292d30] px-2 py-1 text-xs text-gray-300"
                                                >
                                                    {matricula}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500">
                                            Ninguna moto asociada.
                                        </p>
                                    )}
                                </div>

                                {/* BOTONES SIEMPRE ABAJO */}
                                <div className="mt-auto flex items-stretch gap-3 border-t border-[#34393d] pt-5">
                                    <Link
                                        href={`/piezas/${pieza.id_pieza}/modificar`}
                                        className="flex flex-1 items-center justify-center rounded-lg bg-orange-500 px-3 py-3 text-center text-sm font-bold text-black transition hover:bg-orange-400"
                                    >
                                        ✏️ Modificar
                                    </Link>

                                    <form
                                        action={eliminarPieza}
                                        className="flex flex-1"
                                        onSubmit={(evento) => {
                                            if (!window.confirm(
                                                `¿Seguro que quieres eliminar la pieza ${pieza.nombre ?? pieza.id_pieza}?`
                                            )) {
                                                evento.preventDefault();
                                            }
                                        }}
                                    >
                                        <input
                                            type="hidden"
                                            name="id_pieza"
                                            value={pieza.id_pieza}
                                        />

                                        <button
                                            type="submit"
                                            className="w-full rounded-lg bg-red-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                                        >
                                            🗑️ Eliminar
                                        </button>
                                    </form>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
