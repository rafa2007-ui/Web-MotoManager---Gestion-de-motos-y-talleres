
import { Suspense } from "react";
import { prisma } from "../lib/prisma";
import ListaPiezas from "../ListasyAcciones/Listas/ListaPiezas";

async function PiezasContenido() {
    const piezasDB = await prisma.piezas.findMany({
        orderBy: {
            id_pieza: "asc",
        },
    });

    const piezas = piezasDB.map((pieza) => ({
        ...pieza,
        precio: pieza.precio !== null ? Number(pieza.precio) : null,
    }));

    return (
        <>
            <ListaPiezas piezas={piezas} />
        </>
    );
}

export default function PiezasPage() {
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

            {/* CONTENIDO */}
            <Suspense
                fallback={
                    <div className="min-h-screen bg-[#101214] p-10 text-center text-white">
                        <p className="text-xl font-bold">
                            Cargando piezas...
                        </p>
                    </div>
                }
            >
                <PiezasContenido />
            </Suspense>

            {/* FOOTER */}
            <footer className="border-t border-white/10 bg-[#151719] px-6 py-7 text-center">
                <p className="text-xs font-semibold tracking-[3px] text-gray-500">
                    MOTOMANAGER · GESTIÓN DE PIEZAS
                </p>
            </footer>

        </main>
    );
}
