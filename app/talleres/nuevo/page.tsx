
import { prisma } from "../../lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Suspense } from "react";
import { v2 as cloudinary } from "cloudinary";

export const instant = false;

// SUBIR IMAGEN A CLOUDINARY
async function subirImagenCloudinary(imagen: File): Promise<string> {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const bytes = await imagen.arrayBuffer();
    const buffer = Buffer.from(bytes);

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "motomanager/talleres",
                resource_type: "image",
            },
            (error, resultado) => {
                if (error || !resultado) {
                    reject(error || new Error("No se pudo subir la imagen."));
                    return;
                }

                resolve(resultado.secure_url);
            }
        );

        stream.end(buffer);
    });
}

// CREAR TALLER
async function crearTaller(formData: FormData) {
    "use server";

    const nombre = String(formData.get("nombre") || "").trim();
    const dueno = String(formData.get("dueno_taller") || "").trim();
    const telefonoTexto = String(formData.get("telefono") || "").trim();
    const gmail = String(formData.get("gmail") || "").trim();
    const direccion = String(formData.get("direccion") || "").trim();

    const empleadosTexto = String(
        formData.get("cantidad_empleados") || "0"
    ).trim();

    const telefono = Number(telefonoTexto);
    const empleados = Number(empleadosTexto);

    // RECIBIR LAS MATRÍCULAS SELECCIONADAS
    const matriculasSeleccionadas = [
        ...new Set(
            formData
                .getAll("matriculas_motos")
                .map((valor) => String(valor).trim())
                .filter(Boolean)
        ),
    ];

    // VALIDAR DATOS
    if (
        !nombre ||
        !dueno ||
        !telefonoTexto ||
        !gmail ||
        !direccion ||
        !/^\d+$/.test(telefonoTexto) ||
        !Number.isSafeInteger(telefono) ||
        !Number.isInteger(empleados) ||
        empleados < 0
    ) {
        throw new Error("Comprueba los datos introducidos.");
    }

    // VALIDAR LONGITUDES DEL ESQUEMA PRISMA
    if (
        nombre.length > 30 ||
        dueno.length > 30 ||
        gmail.length > 30 ||
        direccion.length > 200
    ) {
        throw new Error("Alguno de los campos supera la longitud permitida.");
    }

    // RECIBIR IMAGEN
    const archivo = formData.get("imagen");

    let enlaceFoto: string | null = null;

    if (archivo instanceof File && archivo.size > 0) {
        const tiposPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
        ];

        if (!tiposPermitidos.includes(archivo.type)) {
            throw new Error(
                "Formato de imagen no válido. Utiliza JPG, PNG, WEBP o GIF."
            );
        }

        if (archivo.size > 5 * 1024 * 1024) {
            throw new Error("La imagen no puede superar los 5 MB.");
        }

        enlaceFoto = await subirImagenCloudinary(archivo);

        if (enlaceFoto.length > 300) {
            throw new Error("La URL de la imagen supera los 300 caracteres.");
        }
    }

    // CREAR TALLER Y ASIGNAR MOTOS LIBRES
    await prisma.$transaction(
        async (tx) => {
            // COMPROBAR QUE LAS MOTOS SELECCIONADAS EXISTEN
            const motosSeleccionadas = matriculasSeleccionadas.length
                ? await tx.motos.findMany({
                    where: {
                        matricula: {
                            in: matriculasSeleccionadas,
                        },
                    },
                    select: {
                        matricula: true,
                        id_taller: true,
                    },
                })
                : [];

            if (motosSeleccionadas.length !== matriculasSeleccionadas.length) {
                throw new Error(
                    "Alguna de las motos seleccionadas no existe."
                );
            }

            // COMPROBAR QUE NINGUNA MOTO ESTÁ ASIGNADA
            const motosOcupadas = motosSeleccionadas.filter(
                (moto) => moto.id_taller !== null
            );

            if (motosOcupadas.length > 0) {
                throw new Error(
                    `No se puede crear el taller. Las siguientes motos ya pertenecen a otro taller: ${motosOcupadas
                        .map((moto) => moto.matricula)
                        .join(", ")}. Desasígnalas primero desde la modificación correspondiente.`
                );
            }

            // OBTENER EL ÚLTIMO ID REGISTRADO
            const ultimoTaller = await tx.talleres.findFirst({
                orderBy: {
                    id: "desc",
                },
                select: {
                    id: true,
                },
            });

            const nuevoId = (ultimoTaller?.id ?? 0) + 1;

            // CREAR EL TALLER
            await tx.talleres.create({
                data: {
                    id: nuevoId,
                    nombre,
                    dueno_taller: dueno,
                    matricula_motos: matriculasSeleccionadas,
                    cantidad_empleados: empleados,
                    telefono,
                    gmail,
                    direccion,
                    enlace_foto: enlaceFoto,
                },
            });

            // ASIGNAR LAS MOTOS SELECCIONADAS AL NUEVO TALLER
            if (matriculasSeleccionadas.length > 0) {
                await tx.motos.updateMany({
                    where: {
                        matricula: {
                            in: matriculasSeleccionadas,
                        },
                        id_taller: null,
                    },
                    data: {
                        id_taller: nuevoId,
                    },
                });

                // COMPROBAR QUE TODAS LAS MOTOS SE HAN ASIGNADO
                const motosActualizadas = await tx.motos.count({
                    where: {
                        matricula: {
                            in: matriculasSeleccionadas,
                        },
                        id_taller: nuevoId,
                    },
                });

                if (motosActualizadas !== matriculasSeleccionadas.length) {
                    throw new Error(
                        "No se han podido asignar todas las motos seleccionadas."
                    );
                }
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

// CONTENIDO DEL FORMULARIO
async function NuevoTallerContenido() {
    const motos = await prisma.motos.findMany({
        orderBy: {
            matricula: "asc",
        },
        select: {
            matricula: true,
            nombre: true,
            marca: true,
            id_taller: true,
        },
    });

    return (
        <main className="min-h-screen bg-[#101214] text-white">

            {/* CABECERA */}
            <header className="border-b border-white/10 bg-[#151719]">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-12">

                    <Link href="/" className="text-2xl font-black tracking-wider">
                        MOTO<span className="text-orange-500">MANAGER</span>
                    </Link>

                    <Link
                        href="/talleres"
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:border-orange-500 hover:text-orange-500"
                    >
                        ← Volver a talleres
                    </Link>

                </div>
            </header>

            {/* FORMULARIO */}
            <section className="mx-auto max-w-3xl px-6 py-14">

                <div className="mb-10">

                    <span className="text-xs font-bold tracking-[4px] text-orange-500">
                        ADMINISTRACIÓN
                    </span>

                    <h1 className="mt-4 text-4xl font-black">
                        Añadir taller
                    </h1>

                    <p className="mt-4 text-gray-400">
                        Introduce los datos del nuevo taller para registrarlo
                        en nuestra plataforma.
                    </p>

                </div>

                <form
                    action={crearTaller}
                    className="space-y-6 rounded-2xl border border-white/10 bg-[#1b1e20] p-7 md:p-10"
                >

                    {/* NOMBRE */}
                    <div>
                        <label
                            htmlFor="nombre"
                            className="mb-2 block text-sm font-semibold text-gray-300"
                        >
                            Nombre del taller *
                        </label>

                        <input
                            id="nombre"
                            name="nombre"
                            type="text"
                            maxLength={30}
                            placeholder="Ej. EuroTaller"
                            required
                            className="w-full rounded-xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {/* RESPONSABLE */}
                    <div>
                        <label
                            htmlFor="dueno_taller"
                            className="mb-2 block text-sm font-semibold text-gray-300"
                        >
                            Dueño o responsable *
                        </label>

                        <input
                            id="dueno_taller"
                            name="dueno_taller"
                            type="text"
                            maxLength={30}
                            placeholder="Nombre del responsable"
                            required
                            className="w-full rounded-xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {/* TELÉFONO Y EMPLEADOS */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                        <div>
                            <label
                                htmlFor="telefono"
                                className="mb-2 block text-sm font-semibold text-gray-300"
                            >
                                Teléfono *
                            </label>

                            <input
                                id="telefono"
                                name="telefono"
                                type="tel"
                                inputMode="numeric"
                                pattern="[0-9]+"
                                placeholder="648019323"
                                required
                                className="w-full rounded-xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="cantidad_empleados"
                                className="mb-2 block text-sm font-semibold text-gray-300"
                            >
                                Número de empleados
                            </label>

                            <input
                                id="cantidad_empleados"
                                name="cantidad_empleados"
                                type="number"
                                min="0"
                                step="1"
                                defaultValue="0"
                                className="w-full rounded-xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-orange-500"
                            />
                        </div>

                    </div>

                    {/* CORREO */}
                    <div>
                        <label
                            htmlFor="gmail"
                            className="mb-2 block text-sm font-semibold text-gray-300"
                        >
                            Correo electrónico *
                        </label>

                        <input
                            id="gmail"
                            name="gmail"
                            type="email"
                            maxLength={30}
                            placeholder="taller@gmail.com"
                            required
                            className="w-full rounded-xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {/* DIRECCIÓN */}
                    <div>
                        <label
                            htmlFor="direccion"
                            className="mb-2 block text-sm font-semibold text-gray-300"
                        >
                            Dirección *
                        </label>

                        <input
                            id="direccion"
                            name="direccion"
                            type="text"
                            maxLength={200}
                            placeholder="Calle, número, código postal y ciudad"
                            required
                            className="w-full rounded-xl border border-white/10 bg-[#101214] px-4 py-3 text-white outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {/* SELECCIONAR MOTOS */}
                    <div>
                        <div className="mb-3">
                            <h2 className="text-sm font-semibold text-gray-300">
                                Motos del taller
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Puedes seleccionar varias motos, pero solo
                                aquellas que todavía no estén asignadas a
                                ningún taller.
                            </p>
                        </div>

                        {motos.length === 0 ? (
                            <p className="rounded-xl border border-white/10 bg-[#101214] p-4 text-sm text-gray-500">
                                Todavía no hay motos registradas.
                            </p>
                        ) : (
                            <div className="max-h-80 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-[#101214] p-4">

                                {motos.map((moto) => {
                                    const estaAsignada = moto.id_taller !== null;

                                    return (
                                        <label
                                            key={moto.matricula}
                                            className={`flex items-center gap-3 rounded-lg border p-3 transition ${estaAsignada
                                                    ? "cursor-not-allowed border-white/5 bg-[#151719] opacity-50"
                                                    : "cursor-pointer border-white/5 bg-[#1b1e20] hover:border-orange-500/50"
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                name="matriculas_motos"
                                                value={moto.matricula}
                                                disabled={estaAsignada}
                                                className="h-4 w-4 accent-orange-500 disabled:cursor-not-allowed disabled:opacity-30"
                                            />

                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-white">
                                                    {moto.nombre || "Moto sin nombre"}
                                                </p>

                                                <p className="text-xs text-gray-400">
                                                    {moto.marca || "Marca no indicada"} · {moto.matricula}
                                                </p>

                                                {estaAsignada && (
                                                    <p className="mt-1 text-xs text-red-400">
                                                        Ya asignada a otro taller
                                                    </p>
                                                )}

                                                {!estaAsignada && (
                                                    <p className="mt-1 text-xs text-green-400">
                                                        Disponible
                                                    </p>
                                                )}
                                            </div>
                                        </label>
                                    );
                                })}

                            </div>
                        )}
                    </div>

                    {/* FOTOGRAFÍA */}
                    <div>
                        <label
                            htmlFor="imagen"
                            className="mb-2 block text-sm font-semibold text-gray-300"
                        >
                            Fotografía del taller
                        </label>

                        <input
                            id="imagen"
                            name="imagen"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="w-full rounded-xl border border-white/10 bg-[#101214] px-4 py-3 text-sm text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-orange-500 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-orange-600"
                        />

                        <p className="mt-2 text-xs text-gray-500">
                            Selecciona una imagen JPG, PNG, WEBP o GIF.
                            Tamaño máximo: 5 MB. Se guardará automáticamente
                            en Cloudinary.
                        </p>
                    </div>

                    {/* BOTONES */}
                    <div className="flex flex-col gap-4 pt-4 sm:flex-row">

                        <button
                            type="submit"
                            className="flex-1 rounded-xl bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600"
                        >
                            + Guardar taller
                        </button>

                        <Link
                            href="/talleres"
                            className="rounded-xl border border-white/10 px-6 py-4 text-center font-semibold text-gray-300 transition hover:border-white/30 hover:text-white"
                        >
                            Cancelar
                        </Link>

                    </div>

                    <p className="text-xs text-gray-500">
                        * Los campos marcados son obligatorios.
                    </p>

                </form>

            </section>

            {/* FOOTER */}
            <footer className="border-t border-white/10 bg-[#151719] px-6 py-7 text-center">
                <p className="text-xs font-semibold tracking-[3px] text-gray-500">
                    MOTOMANAGER · GESTIÓN DE TALLERES
                </p>
            </footer>

        </main>
    );
}

// PÁGINA PRINCIPAL
export default function NuevoTallerPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-[#101214] p-10 text-center text-white">
                    Cargando formulario...
                </main>
            }
        >
            <NuevoTallerContenido />
        </Suspense>
    );
}
