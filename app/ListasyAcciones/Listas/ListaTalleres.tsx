
"use client";

import { useState } from "react";
import Link from "next/link";
import BotonEliminar from "../Acciones/accionesTalleres";

type Taller = {
    id: number;
    nombre: string | null;
    dueno_taller: string | null;
    matricula_motos: string[];
    cantidad_empleados: number | null;
    telefono: number | null;
    gmail: string | null;
    direccion: string | null;
    enlace_foto: string | null;
};

type Props = {
    talleres: Taller[];
    error: string;
    eliminarTaller: (
        estado: string | null,
        formData: FormData
    ) => Promise<string | null>;
};

export default function ListaTalleres({
    talleres,
    error,
    eliminarTaller,
}: Props) {

    const [orden, setOrden] = useState<
        "original" | "nombre" | "empleados"
    >("original");

    const [direccion, setDireccion] = useState<
        "asc" | "desc"
    >("asc");

    function cambiarOrden(tipo: "nombre" | "empleados") {
        if (orden === tipo) {
            setDireccion(direccion === "asc" ? "desc" : "asc");
        } else {
            setOrden(tipo);
            setDireccion("asc");
        }
    }

    const talleresOrdenados = [...talleres].sort((a, b) => {
        if (orden === "nombre") {
            const resultado = (a.nombre ?? "").localeCompare(
                b.nombre ?? "",
                "es",
                { sensitivity: "base" }
            );

            return direccion === "asc" ? resultado : -resultado;
        }

        if (orden === "empleados") {
            const resultado =
                (a.cantidad_empleados ?? 0) -
                (b.cantidad_empleados ?? 0);

            return direccion === "asc" ? resultado : -resultado;
        }

        return a.id - b.id;
    });

    return (
        <section className="mx-auto max-w-7xl px-6 py-14 md:px-12">

            {/* TÍTULO */}
            <div className="mb-12">
                <span className="text-xs font-bold tracking-[4px] text-orange-500">
                    ADMINISTRACIÓN
                </span>

                <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
                    Nuestros talleres
                </h1>

                <p className="mt-4 max-w-2xl text-gray-400">
                    Consulta los talleres mecánicos registrados en nuestra plataforma
                    y encuentra toda su información de contacto.
                </p>
            </div>

            {/* ESTADÍSTICAS */}
            <div className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div className="rounded-2xl border border-white/10 bg-[#1b1e20] p-7">
                    <p className="text-sm text-gray-400">
                        Talleres registrados
                    </p>

                    <p className="mt-3 text-5xl font-black text-orange-500">
                        {error ? "—" : talleres.length}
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

            {/* ORDENACIÓN */}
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
                    onClick={() => cambiarOrden("empleados")}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                        orden === "empleados"
                            ? "border-orange-500 bg-orange-500 text-white"
                            : "border-white/10 bg-[#1b1e20] text-gray-300 hover:border-orange-500 hover:text-orange-500"
                    }`}
                >
                    👥 Empleados{" "}
                    {orden === "empleados"
                        ? direccion === "asc" ? "↑ Menos" : "↓ Más"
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

            {/* AÑADIR TALLER */}
            <div className="mb-8 flex justify-end">
                <Link
                    href="/talleres/nuevo"
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-orange-600"
                >
                    <span className="text-xl">+</span>
                    Añadir taller
                </Link>
            </div>

            {/* LISTADO */}
            <div className="mb-7 flex items-center justify-between">
                <h2 className="text-2xl font-bold">
                    Listado de talleres
                </h2>

                <span className="text-sm text-gray-500">
                    {talleresOrdenados.length} resultados
                </span>
            </div>

            {error ? (

                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-7 text-red-400">
                    {error}

                    <p className="mt-2 text-sm text-gray-400">
                        Comprueba la conexión con PostgreSQL.
                    </p>
                </div>

            ) : talleresOrdenados.length === 0 ? (

                <div className="rounded-2xl border border-white/10 bg-[#1b1e20] p-12 text-center">
                    <p className="text-5xl">🔧</p>

                    <h3 className="mt-5 text-xl font-bold">
                        No hay talleres
                    </h3>

                    <p className="mt-2 text-gray-400">
                        Todavía no hay talleres registrados.
                    </p>
                </div>

            ) : (

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">

                    {talleresOrdenados.map((taller) => (

                        <article
                            key={taller.id}
                            className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1b1e20] shadow-lg transition duration-300 hover:-translate-y-2 hover:border-orange-500/60 hover:shadow-orange-500/10"
                        >

                            {/* FOTO */}
                            <div className="relative h-56 overflow-hidden bg-[#25292c]">

                                {taller.enlace_foto?.startsWith("https://") ? (

                                    <img
                                        src={taller.enlace_foto}
                                        alt={`Fotografía de ${taller.nombre ?? "taller"}`}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                                    />

                                ) : (

                                    <div className="flex h-full items-center justify-center text-6xl">
                                        🔧
                                    </div>

                                )}

                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                                <span className="absolute left-5 top-4 rounded-full bg-orange-500 px-4 py-2 text-sm font-black text-white shadow-lg">
                                    TALLER #{taller.id}
                                </span>

                                {/* MODIFICAR */}
                                <div className="absolute bottom-4 left-5">
                                    <Link
                                        href={`/talleres/editar/${taller.id}`}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-500 bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-lg transition hover:bg-blue-700"
                                    >
                                        ✏️ Modificar
                                    </Link>
                                </div>

                                {/* ELIMINAR */}
                                <div className="absolute bottom-4 right-5">
                                    <BotonEliminar
                                        id={String(taller.id)}
                                        eliminarTaller={eliminarTaller}
                                    />
                                </div>

                            </div>

                            {/* INFORMACIÓN */}
                            <div className="p-6">

                                <h3 className="mb-5 text-2xl font-black transition group-hover:text-orange-500">
                                    {taller.nombre ?? "Sin nombre"}
                                </h3>

                                <div className="space-y-4 text-sm">

                                    <div className="flex gap-3">
                                        <span className="text-xl">👤</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Responsable
                                            </p>
                                            <p className="mt-1 text-gray-200">
                                                {taller.dueno_taller ?? "No disponible"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">📞</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Teléfono
                                            </p>
                                            <p className="mt-1 text-gray-200">
                                                {taller.telefono ?? "No disponible"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">✉️</span>
                                        <div className="min-w-0">
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Correo electrónico
                                            </p>
                                            <p className="mt-1 break-all text-gray-200">
                                                {taller.gmail ?? "No disponible"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">📍</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Dirección
                                            </p>
                                            <p className="mt-1 leading-relaxed text-gray-200">
                                                {taller.direccion ?? "No disponible"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">🏍️</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Matrículas de motos
                                            </p>

                                            {taller.matricula_motos.length > 0 ? (
                                                <ul className="mt-1 list-inside list-disc text-gray-200">
                                                    {taller.matricula_motos.map(
                                                        (matricula, i) => (
                                                            <li key={`${matricula}-${i}`}>
                                                                {matricula}
                                                            </li>
                                                        )
                                                    )}
                                                </ul>
                                            ) : (
                                                <p className="mt-1 text-gray-400">
                                                    No hay matrículas registradas
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <span className="text-xl">👥</span>
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Empleados
                                            </p>
                                            <p className="mt-1 text-gray-200">
                                                {taller.cantidad_empleados ?? "No disponible"}
                                            </p>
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
