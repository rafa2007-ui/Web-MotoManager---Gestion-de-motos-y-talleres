
import { prisma } from "../../../lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect, notFound } from "next/navigation";
import { Suspense } from "react";

type Moto = {
    matricula: string;
    id_taller: number | null;
    nombre: string | null;
};

async function actualizarTaller(formData: FormData) {
    "use server";

    const id = Number(formData.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
        throw new Error("ID de taller no válido.");
    }

    const nombre = String(formData.get("nombre") ?? "").trim();
    const dueno_taller = String(formData.get("dueno_taller") ?? "").trim();
    const cantidad_empleados = Number(formData.get("cantidad_empleados"));
    const telefonoTexto = String(formData.get("telefono") ?? "").trim();
    const telefono = telefonoTexto === "" ? null : Number(telefonoTexto);
    const gmail = String(formData.get("gmail") ?? "").trim();
    const direccion = String(formData.get("direccion") ?? "").trim();
    const enlace_foto = String(formData.get("enlace_foto") ?? "").trim();

    const matriculas = [
        ...new Set(
            formData
                .getAll("matriculas")
                .map((valor) => String(valor).trim())
                .filter(Boolean)
        ),
    ];

    if (
        nombre.length > 30 ||
        dueno_taller.length > 30 ||
        gmail.length > 30 ||
        direccion.length > 200 ||
        enlace_foto.length > 300
    ) {
        throw new Error("Alguno de los campos supera la longitud permitida.");
    }

    if (
        !Number.isInteger(cantidad_empleados) ||
        cantidad_empleados < 0 ||
        (telefono !== null &&
            (!Number.isSafeInteger(telefono) || telefono < 0))
    ) {
        throw new Error(
            "La cantidad de empleados y el teléfono deben ser números válidos."
        );
    }

    await prisma.$transaction(
        async (tx: Prisma.TransactionClient) => {
            const taller = await tx.talleres.findUnique({
                where: { id },
            });

            if (!taller) {
                throw new Error("El taller no existe.");
            }

            // Comprobar que todas las motos seleccionadas existen
            const motosSeleccionadas = matriculas.length > 0
                ? await tx.motos.findMany({
                    where: {
                        matricula: {
                            in: matriculas,
                        },
                    },
                    select: {
                        matricula: true,
                        id_taller: true,
                    },
                })
                : [];

            if (motosSeleccionadas.length !== matriculas.length) {
                throw new Error(
                    "Alguna de las motos seleccionadas no existe."
                );
            }

            // Impedir que se asignen motos pertenecientes a otro taller
            const motosDeOtroTaller = motosSeleccionadas.filter(
                (moto) =>
                    moto.id_taller !== null &&
                    moto.id_taller !== id
            );

            if (motosDeOtroTaller.length > 0) {
                throw new Error(
                    `Estas motos pertenecen a otro taller: ${motosDeOtroTaller
                        .map((moto) => moto.matricula)
                        .join(", ")}.`
                );
            }

            // Actualizar los datos del taller
            await tx.talleres.update({
                where: { id },
                data: {
                    nombre,
                    dueno_taller,
                    cantidad_empleados,
                    telefono,
                    gmail,
                    direccion,
                    enlace_foto: enlace_foto || null,
                },
            });

            // Desasignar las motos que se han quitado de este taller
            await tx.motos.updateMany({
                where: {
                    id_taller: id,
                    matricula: {
                        notIn: matriculas,
                    },
                },
                data: {
                    id_taller: null,
                },
            });

            // Asignar las motos seleccionadas a este taller
            if (matriculas.length > 0) {
                await tx.motos.updateMany({
                    where: {
                        matricula: {
                            in: matriculas,
                        },
                        OR: [
                            { id_taller: null },
                            { id_taller: id },
                        ],
                    },
                    data: {
                        id_taller: id,
                    },
                });
            }

            // RECONSTRUIR LAS RELACIONES DE TODOS LOS TALLERES
            // usando motos.id_taller como referencia principal.

            const todosLosTalleres = await tx.talleres.findMany({
                select: {
                    id: true,
                },
            });

            const todasLasMotos = await tx.motos.findMany({
                where: {
                    id_taller: {
                        not: null,
                    },
                },
                select: {
                    matricula: true,
                    id_taller: true,
                },
            });

            for (const tallerActual of todosLosTalleres) {
                const matriculasCorrectas = todasLasMotos
                    .filter((moto) => moto.id_taller === tallerActual.id)
                    .map((moto) => moto.matricula);

                await tx.talleres.update({
                    where: {
                        id: tallerActual.id,
                    },
                    data: {
                        matricula_motos: matriculasCorrectas,
                    },
                });
            }
        },
        {
            maxWait: 10000,
            timeout: 20000,
        }
    );

    revalidatePath("/talleres");
    revalidatePath("/motos");

    redirect("/talleres");
}

async function FormularioEditar({ id }: { id: number }) {
    const taller = await prisma.talleres.findUnique({
        where: { id },
    });

    if (!taller) {
        notFound();
    }

    const motos: Moto[] = await prisma.motos.findMany({
        orderBy: {
            matricula: "asc",
        },
        select: {
            matricula: true,
            id_taller: true,
            nombre: true,
        },
    });

    return (
        <main className="min-h-screen bg-black px-4 py-10 text-white">
            <div className="mx-auto max-w-3xl">

                <div className="mb-8">
                    <p className="mb-2 text-sm font-bold uppercase tracking-widest text-blue-400">
                        MotoManager · Administración
                    </p>

                    <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                        Modificar taller
                    </h1>

                    <p className="mt-2 text-gray-400">
                        Actualiza la información del taller y administra sus motos.
                    </p>
                </div>

                <form action={actualizarTaller} className="space-y-7">
                    <input type="hidden" name="id" value={taller.id} />

                    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl sm:p-8">

                        <div className="mb-6 flex items-center gap-3 border-b border-zinc-800 pb-5">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-950 text-2xl">
                                🏍️
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    Datos del taller
                                </h2>
                                <p className="text-sm text-gray-400">
                                    Información general del establecimiento
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-300">
                                    Nombre del taller
                                </label>
                                <input
                                    type="text"
                                    name="nombre"
                                    defaultValue={taller.nombre ?? ""}
                                    maxLength={30}
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-900"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-300">
                                    Dueño del taller
                                </label>
                                <input
                                    type="text"
                                    name="dueno_taller"
                                    defaultValue={taller.dueno_taller ?? ""}
                                    maxLength={30}
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-900"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-300">
                                    Cantidad de empleados
                                </label>
                                <input
                                    type="number"
                                    name="cantidad_empleados"
                                    min="0"
                                    step="1"
                                    defaultValue={taller.cantidad_empleados ?? 0}
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-900"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-300">
                                    Teléfono
                                </label>
                                <input
                                    type="number"
                                    name="telefono"
                                    defaultValue={taller.telefono ?? ""}
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-900"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-300">
                                    Correo electrónico
                                </label>
                                <input
                                    type="email"
                                    name="gmail"
                                    defaultValue={taller.gmail ?? ""}
                                    maxLength={30}
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-900"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-300">
                                    Dirección
                                </label>
                                <input
                                    type="text"
                                    name="direccion"
                                    defaultValue={taller.direccion ?? ""}
                                    maxLength={200}
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-900"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-sm font-semibold text-gray-300">
                                    Enlace de la fotografía
                                </label>
                                <input
                                    type="text"
                                    name="enlace_foto"
                                    defaultValue={taller.enlace_foto ?? ""}
                                    maxLength={300}
                                    placeholder="https://..."
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none placeholder:text-gray-500 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-900"
                                />
                            </div>

                        </div>
                    </section>

                    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl sm:p-8">

                        <div className="mb-6 flex items-center gap-3 border-b border-zinc-800 pb-5">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-950 text-2xl">
                                🔧
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    Gestión de motos
                                </h2>
                                <p className="text-sm text-gray-400">
                                    Selecciona las motos que pertenecen a este taller.
                                </p>
                            </div>
                        </div>

                        <div className="mb-5 flex flex-wrap gap-2 text-xs font-semibold">
                            <span className="rounded-full bg-blue-950 px-3 py-2 text-blue-300">
                                ● Este taller
                            </span>

                            <span className="rounded-full bg-green-950 px-3 py-2 text-green-300">
                                ● Sin taller
                            </span>

                            <span className="rounded-full bg-zinc-800 px-3 py-2 text-gray-400">
                                ● Otro taller
                            </span>
                        </div>

                        <div className="space-y-3">

                            {motos.map((moto) => {
                                const perteneceEsteTaller = moto.id_taller === id;

                                const perteneceOtroTaller =
                                    moto.id_taller !== null &&
                                    moto.id_taller !== id;

                                return (
                                    <label
                                        key={moto.matricula}
                                        className={`flex items-center gap-4 rounded-xl border p-4 transition ${
                                            perteneceOtroTaller
                                                ? "cursor-not-allowed border-zinc-800 bg-zinc-800/50 opacity-50"
                                                : "cursor-pointer border-zinc-700 bg-zinc-800 hover:border-blue-500 hover:bg-zinc-800"
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            name="matriculas"
                                            value={moto.matricula}
                                            defaultChecked={perteneceEsteTaller}
                                            disabled={perteneceOtroTaller}
                                            className="h-5 w-5 shrink-0 cursor-pointer accent-blue-500"
                                        />

                                        <div className="min-w-0 flex-1">
                                            <p className="font-bold text-white">
                                                {moto.matricula}
                                            </p>

                                            {moto.nombre && (
                                                <p className="mt-1 text-sm text-gray-400">
                                                    {moto.nombre}
                                                </p>
                                            )}
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                                perteneceEsteTaller
                                                    ? "bg-blue-950 text-blue-300"
                                                    : perteneceOtroTaller
                                                        ? "bg-zinc-700 text-gray-400"
                                                        : "bg-green-950 text-green-300"
                                            }`}
                                        >
                                            {perteneceEsteTaller
                                                ? "Asignada"
                                                : perteneceOtroTaller
                                                    ? "Otro taller"
                                                    : "Disponible"}
                                        </span>
                                    </label>
                                );
                            })}

                            {motos.length === 0 && (
                                <p className="rounded-xl border border-zinc-800 bg-zinc-800 p-6 text-center text-gray-400">
                                    No hay motos registradas.
                                </p>
                            )}

                        </div>
                    </section>

                    <div className="flex flex-col-reverse gap-3 pb-8 sm:flex-row sm:justify-end">

                        <a
                            href="/talleres"
                            className="rounded-xl border border-zinc-700 bg-zinc-900 px-6 py-3 text-center font-semibold text-gray-300 transition hover:border-zinc-500 hover:bg-zinc-800 hover:text-white"
                        >
                            Cancelar
                        </a>

                        <button
                            type="submit"
                            className="rounded-xl bg-blue-600 px-7 py-3 font-bold text-white shadow-lg shadow-blue-950/50 transition hover:-translate-y-0.5 hover:bg-blue-500"
                        >
                            Guardar cambios
                        </button>

                    </div>
                </form>
            </div>
        </main>
    );
}

async function EditarTallerContenido({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id: idTexto } = await params;
    const id = Number(idTexto);

    if (!Number.isInteger(id) || id <= 0) {
        notFound();
    }

    return <FormularioEditar id={id} />;
}

export default function EditarTaller({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <Suspense
            fallback={
                <p className="bg-black p-6 text-gray-400">
                    Cargando taller...
                </p>
            }
        >
            <EditarTallerContenido params={params} />
        </Suspense>
    );
}
