
import { prisma } from "../../lib/prisma";
import { crearMoto } from "../../ListasyAcciones/Acciones/accionesMotos";
import Link from "next/link";
import { Suspense } from "react";

export default function CrearMotoPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#101214] text-white p-8">
          Cargando formulario...
        </main>
      }
    >
      <FormularioMotoContenido />
    </Suspense>
  );
}

async function FormularioMotoContenido() {
  const [talleres, piezas] = await Promise.all([
    prisma.talleres.findMany({
      orderBy: { id: "asc" },
      select: {
        id: true,
        nombre: true,
      },
    }),

    prisma.piezas.findMany({
      orderBy: { nombre: "asc" },
      select: {
        id_pieza: true,
        nombre: true,
        marca: true,
        modelo: true,
        categoria: true,
        stock: true,
      },
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#101214] text-white p-6 md:p-10">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/motos"
          className="text-orange-500 hover:text-orange-400 mb-6 inline-block"
        >
          ← Volver a motos
        </Link>

        <div className="bg-[#151719] border border-[#292d30] rounded-xl p-6 md:p-8">
          <h1 className="text-3xl font-bold mb-2">
            Añadir nueva moto
          </h1>

          <p className="text-gray-400 mb-8">
            Introduce los datos de la moto y selecciona sus piezas y fotografía.
          </p>

          <form action={crearMoto} className="space-y-5">
            <div>
              <label htmlFor="matricula" className="block mb-2 text-sm">
                Matrícula *
              </label>

              <input
                id="matricula"
                name="matricula"
                required
                maxLength={20}
                className="w-full bg-[#1b1e20] border border-gray-700 rounded-lg p-3 text-white"
                placeholder="Ej. 1234ABC"
              />
            </div>

            <div>
              <label htmlFor="nombre" className="block mb-2 text-sm">
                Nombre
              </label>

              <input
                id="nombre"
                name="nombre"
                maxLength={50}
                className="w-full bg-[#1b1e20] border border-gray-700 rounded-lg p-3 text-white"
                placeholder="Nombre de la moto"
              />
            </div>

            <div>
              <label htmlFor="marca" className="block mb-2 text-sm">
                Marca
              </label>

              <input
                id="marca"
                name="marca"
                maxLength={30}
                className="w-full bg-[#1b1e20] border border-gray-700 rounded-lg p-3 text-white"
                placeholder="Marca"
              />
            </div>

            <div>
              <label htmlFor="id_taller" className="block mb-2 text-sm">
                Taller
              </label>

              <select
                id="id_taller"
                name="id_taller"
                defaultValue=""
                className="w-full bg-[#1b1e20] border border-gray-700 rounded-lg p-3 text-white"
              >
                <option value="">Sin asignar</option>

                {talleres.map((taller) => (
                  <option key={taller.id} value={taller.id}>
                    {taller.nombre || `Taller ${taller.id}`}
                  </option>
                ))}
              </select>
            </div>

            {/* SELECCIÓN MÚLTIPLE DE PIEZAS */}
            <div>
              <label className="block mb-2 text-sm">
                Piezas de la moto
              </label>

              <p className="text-gray-400 text-sm mb-3">
                Selecciona todas las piezas que correspondan a esta moto.
              </p>

              {piezas.length === 0 ? (
                <div className="bg-[#1b1e20] border border-gray-700 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">
                    Todavía no hay piezas registradas.
                  </p>

                  <Link
                    href="/piezas"
                    className="inline-block mt-2 text-orange-500 hover:text-orange-400 text-sm"
                  >
                    Ir a gestionar piezas →
                  </Link>
                </div>
              ) : (
                <div className="bg-[#1b1e20] border border-gray-700 rounded-lg p-4 space-y-3 max-h-80 overflow-y-auto">
                  {piezas.map((pieza) => (
                    <label
                      key={pieza.id_pieza}
                      className="flex items-start gap-3 p-3 rounded-lg bg-[#25292c] hover:bg-[#303538] cursor-pointer transition"
                    >
                      <input
                        type="checkbox"
                        name="piezas"
                        value={pieza.id_pieza}
                        className="mt-1 h-4 w-4 accent-orange-500 shrink-0"
                      />

                      <div className="min-w-0">
                        <p className="font-semibold text-white">
                          {pieza.nombre || `Pieza ${pieza.id_pieza}`}
                        </p>

                        <p className="text-gray-400 text-sm">
                          {[
                            pieza.marca,
                            pieza.modelo,
                            pieza.categoria,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Sin detalles adicionales"}
                        </p>

                        <p className="text-gray-500 text-xs mt-1">
                          Stock: {pieza.stock ?? "No especificado"}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              <p className="text-gray-500 text-xs mt-2">
                Puedes seleccionar tantas piezas como necesites.
              </p>
            </div>

            <div>
              <label htmlFor="descripcion" className="block mb-2 text-sm">
                Descripción
              </label>

              <textarea
                id="descripcion"
                name="descripcion"
                maxLength={500}
                rows={4}
                className="w-full bg-[#1b1e20] border border-gray-700 rounded-lg p-3 text-white"
                placeholder="Describe la moto..."
              />
            </div>

            <div>
              <label htmlFor="imagen" className="block mb-2 text-sm">
                Fotografía de la moto
              </label>

              <input
                id="imagen"
                name="imagen"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="w-full bg-[#1b1e20] border border-gray-700 rounded-lg p-3 text-white file:mr-4 file:rounded-md file:border-0 file:bg-orange-500 file:px-4 file:py-2 file:text-white"
              />

              <p className="text-gray-500 text-xs mt-2">
                Formatos permitidos: JPG, PNG, WEBP y GIF. Máximo 5 MB.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                type="submit"
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg px-6 py-3 transition"
              >
                Guardar moto
              </button>

              <Link
                href="/motos"
                className="text-center bg-[#292d30] hover:bg-[#363b3f] text-white rounded-lg px-6 py-3 transition"
              >
                Cancelar
              </Link>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
