
"use client";

import { useState } from "react";
import Link from "next/link";
import BotonEliminar from "../Acciones/accionesTalleres";

type Moto = {
    matricula: string;
    id_taller: number | null;
    nombre: string | null;
    marca: string | null;
    piezas: string[];
    descripcion: string | null;
    url: string | null;
};

type Props = {
    motos: Moto[];
    error: string;
    eliminarMoto: (
        estado: string | null,
        formData: FormData
    ) => Promise<string | null>;
};

export default function ListaMotos({
    motos,
    error,
    eliminarMoto,
}: Props) {

    const [orden, setOrden] = useState<
        "original" | "nombre" | "marca" | "matricula"
    >("original");

    const [direccion, setDireccion] = useState<"asc" | "desc">("asc");

    function cambiarOrden(tipo: "nombre" | "marca" | "matricula") {
        if (orden === tipo) {
            setDireccion(direccion === "asc" ? "desc" : "asc");
        } else {
            setOrden(tipo);
            setDireccion("asc");
        }
    }

    const motosOrdenadas = [...motos].sort((a, b) => {
        let resultado = 0;

        if (orden === "nombre") {
            resultado = (a.nombre ?? "").localeCompare(
                b.nombre ?? "",
                "es",
                { sensitivity: "base" }
            );
        }

        if (orden === "marca") {
            resultado = (a.marca ?? "").localeCompare(
                b.marca ?? "",
                "es",
                { sensitivity: "base" }
            );
        }

        if (orden === "matricula" || orden === "original") {
            resultado = a.matricula.localeCompare(b.matricula);
        }

        return direccion === "asc" ? resultado : -resultado;
    });

    return (
        <section className="mx-auto max-w-7xl px-6 py-14 md:px-12">

            <div className="mb-12">
                <span className="text-xs font-bold tracking-[4px] text-orange-500">
                    ADMINISTRACIÓN
                </span>

                <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
                    Nuestras motos
                </h1>

                <p className="mt-4 max-w-2xl text-gray-400">
                    Consulta las motos registradas en nuestra plataforma
                    y encuentra toda su información, características
                    y piezas asociadas.
                </p>
            </div>

            <div className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div className="rounded-2xl border border-white/10 bg-[#1b1e20] p-7">
                    <p className="text-sm text-gray-400">
                        Motos registradas
                    </p>

                    <p className="mt-3 text-5xl font-black text-orange-500">
                        {error ? "—" : motos.length}
                    </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#1b1e20] p-7">
                    <p className="text-sm text-gray-400">
                        Estado de la plataforma
                    </p>

                    <p className={`mt-3 text-2xl font-bold ${
                        error ? "text-red-400" : "text-green-400"
                    }`}>
                        {error ? "Sin conexión" : "Conectada"}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        Base de datos · Neon
                    </p>
                </div>

            </div>

            <div className="mb-8 flex flex-wrap items-center gap-3">

                <span className="text-sm font-semibold text-gray-400">
                    Ordenar por:
                </span>

                <button
                    type="button"
                    onClick={() => cambiarOrden("nombre")}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                        orden === "nombre"
                            ? "border-orange-500 bg-orange-500 text-white"
                            : "border-white/10 bg-[#1b1e20] text-gray-300 hover:border-orange-500 hover:text-orange-500"
                    }`}
                >
                    🔤 Nombre{" "}
                    {orden === "nombre"
                        ? direccion === "asc" ? "↑ A-Z" : "↓ Z-A"
                        : ""}
                </button>

                <button
                    type="button"
                    onClick={() => cambiarOrden("marca")}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                        orden === "marca"
                            ? "border-orange-500 bg-orange-500 text-white"
                            : "border-white/10 bg-[#1b1e20] text-gray-300 hover:border-orange-500 hover:text-orange-500"
                    }`}
                >
                    🏍️ Marca{" "}
                    {orden === "marca"
                        ? direccion === "asc" ? "↑ A-Z" : "↓ Z-A"
                        : ""}
                </button>

                <button
                    type="button"
                    onClick={() => cambiarOrden("matricula")}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                        orden === "matricula"
                            ? "border-orange-500 bg-orange-500 text-white"
                            : "border-white/10 bg-[#1b1e20] text-gray-300 hover:border-orange-500 hover:text-orange-500"
                    }`}
                >
                    🔢 Matrícula{" "}
                    {orden === "matricula"
                        ? direccion === "asc" ? "↑ A-Z" : "↓ Z-A"
                        : ""}
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setOrden("original");
                        setDireccion("asc");
                    }}
                    className="rounded-xl border border-white/10 bg-[#1b1e20] px-4 py-3 text-sm font-bold text-gray-300 transition hover:border-orange-500 hover:text-orange-500"
                >
                    ↺ Orden original
                </button>

            </div>

            <div className="mb-8 flex justify-end">
                <Link
                    href="/motos/crear"
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-orange-600"
                >
                    <span className="text-xl">+</span>
                    Añadir moto
                </Link>
            </div>

            <div className="mb-7 flex items-center justify-between">
                <h2 className="text-2xl font-bold">
                    Listado de motos
                </h2>

                <span className="text-sm text-gray-500">
                    {motosOrdenadas.length} resultados
                </span>
            </div>

            {error ? (

                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-7 text-red-400">
                    {error}

                    <p className="mt-2 text-sm text-gray-400">
                        Comprueba la conexión con PostgreSQL.
                    </p>
                </div>

            ) : motosOrdenadas.length === 0 ? (

                <div className="rounded-2xl border border-white/10 bg-[#1b1e20] p-12 text-center">
                    <p className="text-5xl">🏍️</p>

                    <h3 className="mt-5 text-xl font-bold">
                        No hay motos
                    </h3>

                    <p className="mt-2 text-gray-400">
                        Todavía no hay motos registradas.
                    </p>
                </div>

            ) : (

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">

                    {motosOrdenadas.map((moto) => (

                        <article
                            key={moto.matricula}
                            className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1b1e20] shadow-lg transition duration-300 hover:-translate-y-2 hover:border-orange-500/60 hover:shadow-orange-500/10"
                        >

                            <div className="relative h-56 overflow-hidden bg-[#25292c]">

                                {moto.url ? (
                                    <>
                                        <img
                                            src={moto.url}
                                            alt={`Fotografía de ${moto.nombre ?? "moto"}`}
                                            referrerPolicy="no-referrer"
                                            onError={(e) => {
                                                console.error(
                                                    "Error cargando imagen:",
                                                    moto.url
                                                );

                                                e.currentTarget.classList.add("hidden");

                                                const alternativa =
                                                    e.currentTarget.nextElementSibling;

                                                alternativa?.classList.remove("hidden");
                                            }}
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                                        />

                                        <div className="hidden absolute inset-0 items-center justify-center flex-col text-gray-400">
                                            <span className="text-6xl">🏍️</span>
                                            <span className="mt-2 text-sm">
                                                Imagen no disponible
                                            </span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex h-full items-center justify-center text-6xl">
                                        🏍️
                                    </div>
                                )}

                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                                <span className="absolute left-5 top-4 rounded-full bg-orange-500 px-4 py-2 text-sm font-black text-white shadow-lg">
                                    {moto.matricula}
                                </span>

                                <div className="absolute bottom-4 left-5">
                                    <Link
                                        href={`/motos/${encodeURIComponent(moto.matricula)}/modificar`}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-500 bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-lg transition hover:bg-blue-700"
                                    >
                                        ✏️ Modificar
                                    </Link>
                                </div>

                                <div className="absolute bottom-4 right-5">
                                    <BotonEliminar
                                        id={moto.matricula}
                                        eliminarTaller={eliminarMoto}
                                    />
                                </div>

                            </div>

                            <div className="p-6">

                                <h3 className="mb-2 text-2xl font-black transition group-hover:text-orange-500">
                                    {moto.nombre ?? "Moto sin nombre"}
                                </h3>

                                <div className="space-y-4 text-sm">

                                    <div className="flex gap-3">
                                        <span className="text-xl">🏍️</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Marca
                                            </p>
                                            <p className="mt-1 text-gray-200">
                                                {moto.marca ?? "No disponible"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">🔢</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Matrícula
                                            </p>
                                            <p className="mt-1 text-gray-200">
                                                {moto.matricula}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">🔧</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                ID del taller
                                            </p>
                                            <p className="mt-1 text-gray-200">
                                                {moto.id_taller ?? "Sin taller asignado"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">📝</span>
                                        <div className="min-w-0">
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Descripción
                                            </p>
                                            <p className="mt-1 leading-relaxed text-gray-200">
                                                {moto.descripcion ?? "Sin descripción"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">⚙️</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Piezas
                                            </p>

                                            {moto.piezas.length > 0 ? (
                                                <ul className="mt-1 list-inside list-disc text-gray-200">
                                                    {moto.piezas.map((pieza, i) => (
                                                        <li key={`${pieza}-${i}`}>
                                                            {pieza}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="mt-1 text-gray-400">
                                                    No hay piezas registradas
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
