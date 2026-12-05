
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { modificarPieza } from "../../../ListasyAcciones/Acciones/accionesPiezas";

type Props = {
    params: Promise<{
        id_pieza: string;
    }>;
};



async function ModificarPiezaContenido({ params }: Props) {
    const { id_pieza } = await params;
    const id = Number(id_pieza);

    if (!Number.isInteger(id) || id <= 0) {
        notFound();
    }

    const [pieza, motos] = await Promise.all([
        prisma.piezas.findUnique({
            where: {
                id_pieza: id,
            },
        }),
        prisma.motos.findMany({
            orderBy: {
                matricula: "asc",
            },
            select: {
                matricula: true,
                nombre: true,
                marca: true,
            },
        }),
    ]);

    if (!pieza) {
        notFound();
    }

    console.log("error")

    return (
        <main className="min-h-screen bg-[#101214] text-white">

            {/* CABECERA */}
            <header className="border-b border-white/10 bg-[#151719]">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-12">
                    <a href="/" className="text-2xl font-black tracking-wider">
                        MOTO<span className="text-orange-500">MANAGER</span>
                    </a>

                    <Link
                        href="/piezas"
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:border-orange-500 hover:text-orange-500"
                    >
                        ← Volver a piezas
                    </Link>
                </div>
            </header>

            {/* FORMULARIO */}
            <div className="mx-auto max-w-3xl px-5 py-12">

                <div className="mb-8">
                    <p className="mb-2 text-sm font-bold uppercase tracking-widest text-orange-500">
                        MotoManager
                    </p>

                    <h1 className="text-4xl font-bold">
                        Modificar pieza
                    </h1>

                    <p className="mt-2 text-gray-400">
                        Modifica los datos de la pieza y sus motos compatibles.
                    </p>
                </div>

                <form
                    action={modificarPieza}
                    className="space-y-6 rounded-2xl border border-[#292d30] bg-[#1b1e20] p-6 md:p-8"
                >

                    {/* ID */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-gray-300">
                            ID de la pieza
                        </label>

                        <input
                            type="hidden"
                            name="id_pieza"
                            value={pieza.id_pieza}
                        />

                        <input
                            type="number"
                            value={pieza.id_pieza}
                            readOnly
                            className="w-full cursor-not-allowed rounded-xl border border-[#34393d] bg-[#151719] px-4 py-3 text-gray-400 outline-none"
                        />
                    </div>

                    {/* NOMBRE */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-gray-300">
                            Nombre *
                        </label>

                        <input
                            type="text"
                            name="nombre"
                            required
                            maxLength={50}
                            defaultValue={pieza.nombre ?? ""}
                            placeholder="Nombre de la pieza"
                            className="w-full rounded-xl border border-[#34393d] bg-[#101214] px-4 py-3 text-white outline-none focus:border-orange-500"
                        />
                    </div>

                    {/* MARCA Y MODELO */}
                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-300">
                                Marca
                            </label>

                            <input
                                type="text"
                                name="marca"
                                maxLength={50}
                                defaultValue={pieza.marca ?? ""}
                                placeholder="Marca"
                                className="w-full rounded-xl border border-[#34393d] bg-[#101214] px-4 py-3 text-white outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-300">
                                Modelo
                            </label>

                            <input
                                type="text"
                                name="modelo"
                                maxLength={50}
                                defaultValue={pieza.modelo ?? ""}
                                placeholder="Modelo"
                                className="w-full rounded-xl border border-[#34393d] bg-[#101214] px-4 py-3 text-white outline-none focus:border-orange-500"
                            />
                        </div>
                    </div>

                    {/* CATEGORÍA */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-gray-300">
                            Categoría
                        </label>

                        <input
                            type="text"
                            name="categoria"
                            maxLength={50}
                            defaultValue={pieza.categoria ?? ""}
                            placeholder="Motor, frenos, transmisión..."
                            className="w-full rounded-xl border border-[#34393d] bg-[#101214] px-4 py-3 text-white outline-none focus:border-orange-500"
                        />
                    </div>

                    {/* DESCRIPCIÓN */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-gray-300">
                            Descripción
                        </label>

                        <textarea
                            name="descripcion"
                            rows={4}
                            maxLength={500}
                            defaultValue={pieza.descripcion ?? ""}
                            placeholder="Describe las características de la pieza..."
                            className="w-full resize-none rounded-xl border border-[#34393d] bg-[#101214] px-4 py-3 text-white outline-none focus:border-orange-500"
                        />
                    </div>

                    {/* PRECIO Y STOCK */}
                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-300">
                                Precio (€)
                            </label>

                            <input
                                type="number"
                                name="precio"
                                min="0"
                                step="0.01"
                                defaultValue={pieza.precio?.toString() ?? ""}
                                placeholder="0.00"
                                className="w-full rounded-xl border border-[#34393d] bg-[#101214] px-4 py-3 text-white outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-300">
                                Stock
                            </label>

                            <input
                                type="number"
                                name="stock"
                                min="0"
                                step="1"
                                defaultValue={pieza.stock ?? ""}
                                placeholder="0"
                                className="w-full rounded-xl border border-[#34393d] bg-[#101214] px-4 py-3 text-white outline-none focus:border-orange-500"
                            />
                        </div>
                    </div>

                    {/* MOTOS COMPATIBLES */}
                    <div className="border-t border-[#34393d] pt-6">
                        <h2 className="text-xl font-bold">
                            Motos compatibles
                        </h2>

                        <p className="mb-5 mt-2 text-sm text-gray-400">
                            Selecciona una o varias motos en las que se puede utilizar esta pieza.
                        </p>

                        {motos.length === 0 ? (
                            <div className="rounded-xl border border-[#34393d] bg-[#101214] p-5 text-center">
                                <p className="text-gray-400">
                                    Todavía no hay motos registradas.
                                </p>
                            </div>
                        ) : (
                            <div className="max-h-80 space-y-3 overflow-y-auto rounded-xl border border-[#34393d] bg-[#101214] p-4">
                                {motos.map((moto: {
                                    matricula: string;
                                    nombre: string | null;
                                    marca: string | null;
                                }) => (
                                    <label
                                        key={moto.matricula}
                                        className="flex cursor-pointer items-center gap-4 rounded-lg border border-[#292d30] bg-[#1b1e20] p-4 transition hover:border-orange-500"
                                    >
                                        <input
                                            type="checkbox"
                                            name="matriculas_motos"
                                            value={moto.matricula}
                                            defaultChecked={pieza.matriculas_motos.includes(
                                                moto.matricula
                                            )}
                                            className="h-5 w-5 accent-orange-500"
                                        />

                                        <div>
                                            <p className="font-bold text-white">
                                                {moto.nombre || "Moto sin nombre"}
                                            </p>

                                            <p className="text-sm text-gray-400">
                                                {moto.marca || "Sin marca"} · {moto.matricula}
                                            </p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* BOTONES */}
                    <div className="flex flex-col gap-3 border-t border-[#34393d] pt-6 sm:flex-row">
                        <Link
                            href="/piezas"
                            className="flex-1 rounded-xl border border-[#34393d] px-6 py-3 text-center font-bold text-gray-300 transition hover:border-orange-500 hover:text-orange-500"
                        >
                            Cancelar
                        </Link>

                        <button
                            type="submit"
                            className="flex-1 rounded-xl bg-orange-500 px-6 py-3 font-bold text-black transition hover:bg-orange-400"
                        >
                            Guardar cambios
                        </button>
                    </div>

                </form>
            </div>

            {/* FOOTER */}
            <footer className="border-t border-white/10 bg-[#151719] px-6 py-7 text-center">
                <p className="text-xs font-semibold tracking-[3px] text-gray-500">
                    MOTOMANAGER · MODIFICAR PIEZA
                </p>
            </footer>

        </main>
    );
}

export default function ModificarPiezaPage({ params }: Props) {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-[#101214] p-12 text-center text-white">
                    Cargando formulario...
                </main>
            }
        >
            <ModificarPiezaContenido params={params} />
        </Suspense>
    );
}
