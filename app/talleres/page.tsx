
import { prisma } from "../lib/prisma";
import { revalidatePath } from "next/cache";
import { Suspense } from "react";
import ListaTalleres from "../ListasyAcciones/Listas/ListaTalleres";

type Taller = Awaited<
    ReturnType<typeof prisma.talleres.findMany>
>[number];

// Tipo de la acción de eliminación
export type EliminarTallerAction = (
    estado: string | null,
    formData: FormData
) => Promise<string | null>;

// ELIMINAR TALLER
const eliminarTaller: EliminarTallerAction = async (
    _estado,
    formData
) => {
    "use server";

    const id = Number(formData.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
        return "El identificador del taller no es válido.";
    }

    try {
        return await prisma.$transaction(async (tx) => {
            const taller = await tx.talleres.findUnique({
                where: { id },
                select: {
                    id: true,
                    matricula_motos: true,
                },
            });

            if (!taller) {
                return "El taller no existe.";
            }

            // Buscar todas las motos asignadas mediante id_taller
            // o que aparezcan en el array de matrículas del taller.
            const motosRelacionadas = await tx.motos.findMany({
                where: {
                    OR: [
                        { id_taller: id },
                        ...(taller.matricula_motos.length > 0
                            ? [
                                {
                                    matricula: {
                                        in: taller.matricula_motos,
                                    },
                                },
                            ]
                            : []),
                    ],
                },
                select: {
                    matricula: true,
                },
            });

            // Desasignar las motos: id_taller pasa a null.
            await tx.motos.updateMany({
                where: {
                    id_taller: id,
                },
                data: {
                    id_taller: null,
                },
            });

            // Limpiar las matrículas de este taller en los arrays
            // de cualquier taller que las tenga registradas.
            const matriculasRelacionadas = [
                ...new Set(motosRelacionadas.map((moto) => moto.matricula)),
            ];

            if (matriculasRelacionadas.length > 0) {
                const talleresConMatriculas = await tx.talleres.findMany({
                    where: {
                        matricula_motos: {
                            hasSome: matriculasRelacionadas,
                        },
                    },
                    select: {
                        id: true,
                        matricula_motos: true,
                    },
                });

                for (const tallerRelacionado of talleresConMatriculas) {
                    await tx.talleres.update({
                        where: {
                            id: tallerRelacionado.id,
                        },
                        data: {
                            matricula_motos: {
                                set: tallerRelacionado.matricula_motos.filter(
                                    (matricula) =>
                                        !matriculasRelacionadas.includes(matricula)
                                ),
                            },
                        },
                    });
                }
            }

            // Eliminar el taller.
            await tx.talleres.delete({
                where: { id },
            });

            revalidatePath("/talleres");
            revalidatePath("/motos");

            return null;
        });
    } catch (error) {
        console.error("Error al eliminar taller:", error);

        return "No se ha podido eliminar el taller.";
    }
};

// COMPONENTE PRINCIPAL
export default function TalleresPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-[#101214] p-12 text-center text-white">
                    <p className="text-xl font-bold">
                        Cargando talleres...
                    </p>
                </main>
            }
        >
            <TalleresContenido />
        </Suspense>
    );
}

// COMPONENTE QUE CONSULTA POSTGRESQL
async function TalleresContenido() {
    let talleres: Taller[] = [];
    let error = "";

    try {
        talleres = await prisma.talleres.findMany({
            orderBy: {
                id: "asc",
            },
        });
    } catch (e) {
        console.error("Error al consultar PostgreSQL:", e);
        error = "No se han podido cargar los talleres.";
    }

    return (
        <main className="min-h-screen bg-[#101214] text-white">
            <header className="sticky top-0 z-20 border-b border-white/10 bg-[#151719]/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-12">
                    <a href="/" className="text-2xl font-black tracking-wider">
                        MOTO<span className="text-orange-500">MANAGER</span>
                    </a>

                    <a
                        href="/"
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:border-orange-500 hover:text-orange-500"
                    >
                        ← Volver al inicio
                    </a>
                </div>
            </header>

            <ListaTalleres
                talleres={talleres}
                error={error}
                eliminarTaller={eliminarTaller}
            />

            <footer className="border-t border-white/10 bg-[#151719] px-6 py-7 text-center">
                <p className="text-xs font-semibold tracking-[3px] text-gray-500">
                    MOTOMANAGER · GESTIÓN DE TALLERES
                </p>
            </footer>
        </main>
    );
}
