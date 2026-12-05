
"use server";

import { prisma } from "../../lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function crearPieza(formData: FormData) {
    const id_pieza = Number(formData.get("id_pieza"));
    const nombre = String(formData.get("nombre") || "").trim();
    const marca = String(formData.get("marca") || "").trim();
    const modelo = String(formData.get("modelo") || "").trim();
    const categoria = String(formData.get("categoria") || "").trim();
    const descripcion = String(formData.get("descripcion") || "").trim();
    const precioTexto = String(formData.get("precio") || "").trim();
    const stockTexto = String(formData.get("stock") || "").trim();

    const precio = precioTexto === "" ? null : Number(precioTexto);
    const stock = stockTexto === "" ? null : Number(stockTexto);

    const matriculasSeleccionadas = [
        ...new Set(
            formData
                .getAll("matriculas_motos")
                .map((valor) => String(valor).trim())
                .filter(Boolean)
        ),
    ];

    if (!Number.isInteger(id_pieza) || id_pieza <= 0) {
        throw new Error("El identificador de la pieza no es válido.");
    }

    if (precio !== null && (!Number.isFinite(precio) || precio < 0)) {
        throw new Error("El precio no es válido.");
    }

    if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
        throw new Error("El stock no es válido.");
    }

    await prisma.$transaction(async (tx) => {
        const motosSeleccionadas = await tx.motos.findMany({
            where: {
                matricula: {
                    in: matriculasSeleccionadas,
                },
            },
            select: {
                matricula: true,
                piezas: true,
            },
        });

        if (motosSeleccionadas.length !== matriculasSeleccionadas.length) {
            throw new Error("Una o varias motos seleccionadas no existen.");
        }

        await tx.piezas.create({
            data: {
                id_pieza,
                nombre: nombre || null,
                marca: marca || null,
                modelo: modelo || null,
                categoria: categoria || null,
                descripcion: descripcion || null,
                precio,
                stock,
                matriculas_motos: matriculasSeleccionadas,
            },
        });

        if (nombre) {
            for (const moto of motosSeleccionadas) {
                await tx.motos.update({
                    where: {
                        matricula: moto.matricula,
                    },
                    data: {
                        piezas: {
                            set: [
                                ...new Set([
                                    ...moto.piezas,
                                    nombre,
                                ]),
                            ],
                        },
                    },
                });
            }
        }
    }, {
        maxWait: 10000,
        timeout: 20000,
    });

    revalidatePath("/piezas");
    revalidatePath("/motos");
    redirect("/piezas");
}

export async function modificarPieza(formData: FormData) {
    const id_pieza = Number(formData.get("id_pieza"));
    const nombre = String(formData.get("nombre") || "").trim();
    const marca = String(formData.get("marca") || "").trim();
    const modelo = String(formData.get("modelo") || "").trim();
    const categoria = String(formData.get("categoria") || "").trim();
    const descripcion = String(formData.get("descripcion") || "").trim();
    const precioTexto = String(formData.get("precio") || "").trim();
    const stockTexto = String(formData.get("stock") || "").trim();

    const precio = precioTexto === "" ? null : Number(precioTexto);
    const stock = stockTexto === "" ? null : Number(stockTexto);

    const matriculasSeleccionadas = [
        ...new Set(
            formData
                .getAll("matriculas_motos")
                .map((valor) => String(valor).trim())
                .filter(Boolean)
        ),
    ];

    if (!Number.isInteger(id_pieza) || id_pieza <= 0) {
        throw new Error("El identificador de la pieza no es válido.");
    }

    if (precio !== null && (!Number.isFinite(precio) || precio < 0)) {
        throw new Error("El precio no es válido.");
    }

    if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
        throw new Error("El stock no es válido.");
    }

    await prisma.$transaction(async (tx) => {
        const piezaAnterior = await tx.piezas.findUnique({
            where: { id_pieza },
        });

        if (!piezaAnterior) {
            throw new Error("La pieza no existe.");
        }

        const motosSeleccionadas = await tx.motos.findMany({
            where: {
                matricula: {
                    in: matriculasSeleccionadas,
                },
            },
            select: {
                matricula: true,
                piezas: true,
            },
        });

        if (motosSeleccionadas.length !== matriculasSeleccionadas.length) {
            throw new Error("Una o varias motos seleccionadas no existen.");
        }

        const matriculasAnteriores = piezaAnterior.matriculas_motos;

        const todasLasMatriculas = [
            ...new Set([
                ...matriculasAnteriores,
                ...matriculasSeleccionadas,
            ]),
        ];

        const motosAActualizar = await tx.motos.findMany({
            where: {
                matricula: {
                    in: todasLasMatriculas,
                },
            },
            select: {
                matricula: true,
                piezas: true,
            },
        });

        for (const moto of motosAActualizar) {
            const estabaAsociada = matriculasAnteriores.includes(
                moto.matricula
            );

            const debeEstarAsociada = matriculasSeleccionadas.includes(
                moto.matricula
            );

            let piezasActualizadas = [...moto.piezas];

            if (
                estabaAsociada &&
                !debeEstarAsociada &&
                piezaAnterior.nombre
            ) {
                piezasActualizadas = piezasActualizadas.filter(
                    (nombrePieza) => nombrePieza !== piezaAnterior.nombre
                );
            }

            if (debeEstarAsociada && nombre) {
                piezasActualizadas = [
                    ...new Set([
                        ...piezasActualizadas.filter(
                            (nombrePieza) =>
                                nombrePieza !== piezaAnterior.nombre
                        ),
                        nombre,
                    ]),
                ];
            }

            await tx.motos.update({
                where: {
                    matricula: moto.matricula,
                },
                data: {
                    piezas: {
                        set: piezasActualizadas,
                    },
                },
            });
        }

        await tx.piezas.update({
            where: { id_pieza },
            data: {
                nombre: nombre || null,
                marca: marca || null,
                modelo: modelo || null,
                categoria: categoria || null,
                descripcion: descripcion || null,
                precio,
                stock,
                matriculas_motos: matriculasSeleccionadas,
            },
        });
    }, {
        maxWait: 10000,
        timeout: 20000,
    });

    revalidatePath("/piezas");
    revalidatePath("/motos");
    redirect("/piezas");
}

export async function eliminarPieza(formData: FormData) {
    const id_pieza = Number(formData.get("id_pieza"));

    if (!Number.isInteger(id_pieza) || id_pieza <= 0) {
        throw new Error("El identificador de la pieza no es válido.");
    }

    await prisma.$transaction(async (tx) => {
        const pieza = await tx.piezas.findUnique({
            where: { id_pieza },
            select: {
                id_pieza: true,
                nombre: true,
            },
        });

        if (!pieza) {
            throw new Error("La pieza no existe.");
        }

        if (pieza.nombre) {
            const motosAsociadas = await tx.motos.findMany({
                where: {
                    piezas: {
                        has: pieza.nombre,
                    },
                },
                select: {
                    matricula: true,
                    piezas: true,
                },
            });

            for (const moto of motosAsociadas) {
                await tx.motos.update({
                    where: {
                        matricula: moto.matricula,
                    },
                    data: {
                        piezas: {
                            set: moto.piezas.filter(
                                (nombrePieza) => nombrePieza !== pieza.nombre
                            ),
                        },
                    },
                });
            }
        }

        await tx.piezas.delete({
            where: { id_pieza },
        });
    }, {
        maxWait: 10000,
        timeout: 20000,
    });

    revalidatePath("/piezas");
    revalidatePath("/motos");
}
