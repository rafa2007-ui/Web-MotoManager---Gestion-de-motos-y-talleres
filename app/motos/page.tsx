
import { prisma } from "../lib/prisma";
import { revalidatePath } from "next/cache";
import { Suspense } from "react";
import ListaMotos from "../ListasyAcciones/Listas/ListaMotos";

// Tipo obtenido directamente del modelo generado por Prisma
type Moto = Awaited<
    ReturnType<typeof prisma.motos.findMany>
>[number];

// ELIMINAR MOTO DE POSTGRESQL
async function eliminarMoto(
    _estado: string | null,
    formData: FormData
): Promise<string | null> {
    "use server";

    const matricula = String(formData.get("id") ?? "").trim();

    if (!matricula) {
        return "La matrícula de la moto no es válida.";
    }

    try {
        return await prisma.$transaction(async (tx) => {
            const moto = await tx.motos.findUnique({
                where: { matricula },
                select: {
                    matricula: true,
                    id_taller: true,
                    piezas: true,
                },
            });

            if (!moto) {
                return "La moto no existe.";
            }

            // Buscar todos los talleres que tengan esta matrícula.
            const talleresRelacionados = await tx.talleres.findMany({
                where: {
                    matricula_motos: {
                        has: matricula,
                    },
                },
                select: {
                    id: true,
                    matricula_motos: true,
                },
            });

            // Quitar la matrícula de los arrays de los talleres.
            for (const taller of talleresRelacionados) {
                await tx.talleres.update({
                    where: {
                        id: taller.id,
                    },
                    data: {
                        matricula_motos: {
                            set: taller.matricula_motos.filter(
                                (mat: string) => mat !== matricula
                            ),
                        },
                    },
                });
            }

            // Buscar todas las piezas que tengan esta matrícula.
            const piezasRelacionadas = await tx.piezas.findMany({
                where: {
                    matriculas_motos: {
                        has: matricula,
                    },
                },
                select: {
                    id_pieza: true,
                    matriculas_motos: true,
                },
            });

            // Quitar la matrícula de los arrays de las piezas.
            for (const pieza of piezasRelacionadas) {
                await tx.piezas.update({
                    where: {
                        id_pieza: pieza.id_pieza,
                    },
                    data: {
                        matriculas_motos: {
                            set: pieza.matriculas_motos.filter(
                                (mat: string) => mat !== matricula
                            ),
                        },
                    },
                });
            }

            // Eliminar la moto.
            await tx.motos.delete({
                where: {
                    matricula,
                },
            });

            revalidatePath("/motos");
            revalidatePath("/talleres");
            revalidatePath("/piezas");

            return null;
        });
    } catch (error) {
        console.error("Error al eliminar moto:", error);
        return "No se ha podido eliminar la moto.";
    }
}

// COMPONENTE PRINCIPAL
export default function MotosPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-[#101214] p-12 text-center text-white">
                    <p className="text-xl font-bold">
                        Cargando motos...
                    </p>
                </main>
            }
        >
            <MotosContenido />
        </Suspense>
    );
}

// COMPONENTE QUE CONSULTA POSTGRESQL
async function MotosContenido() {
    let motos: Moto[] = [];
    let error = "";

    try {
        motos = await prisma.motos.findMany({
            orderBy: {
                matricula: "asc",
            },
        });
    } catch (e) {
        console.error("Error al consultar las motos:", e);
        error = "No se han podido cargar las motos.";
    }

    return (
        <main className="min-h-screen bg-[#101214] text-white">

            {/* CABECERA */}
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

            {/* LISTADO DE MOTOS */}
            <ListaMotos
                motos={motos}
                error={error}
                eliminarMoto={eliminarMoto}
            />

            {/* FOOTER */}
            <footer className="border-t border-white/10 bg-[#151719] px-6 py-7 text-center">
                <p className="text-xs font-semibold tracking-[3px] text-gray-500">
                    MOTOMANAGER · GESTIÓN DE MOTOS
                </p>
            </footer>

        </main>
    );
}
