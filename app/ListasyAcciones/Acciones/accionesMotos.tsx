
"use server";

import { prisma } from "../../lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

type ImagenCloudinary = {
  secure_url: string;
  public_id: string;
};

async function subirImagenCloudinary(
  imagen: File
): Promise<ImagenCloudinary> {
  const bytes = await imagen.arrayBuffer();
  const buffer = Buffer.from(bytes);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "motomanager/motos",
        resource_type: "image",
      },
      (error, resultado) => {
        if (error || !resultado) {
          reject(error ?? new Error("No se pudo subir la imagen."));
          return;
        }

        resolve({
          secure_url: resultado.secure_url,
          public_id: resultado.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

function validarImagen(
  imagen: FormDataEntryValue | null
): imagen is File {
  if (!(imagen instanceof File) || imagen.size === 0) {
    return false;
  }

  const tiposPermitidos = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  return (
    tiposPermitidos.includes(imagen.type) &&
    imagen.size <= 5 * 1024 * 1024
  );
}

// CREAR MOTO
export async function crearMoto(formData: FormData) {
  const matricula = String(formData.get("matricula") ?? "").trim();
  const nombre = String(formData.get("nombre") ?? "").trim();
  const marca = String(formData.get("marca") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const idTallerTexto = String(formData.get("id_taller") ?? "").trim();

  const piezasSeleccionadas = [
    ...new Set(
      formData
        .getAll("piezas")
        .map((valor) => String(valor).trim())
        .filter(Boolean)
    ),
  ];

  const imagen = formData.get("imagen");

  if (!matricula) {
    throw new Error("La matrícula es obligatoria.");
  }

  if (
    imagen instanceof File &&
    imagen.size > 0 &&
    !validarImagen(imagen)
  ) {
    throw new Error(
      "La imagen debe ser JPG, PNG, WEBP o GIF y no superar los 5 MB."
    );
  }

  const idTaller = idTallerTexto ? Number(idTallerTexto) : null;

  if (
    idTallerTexto &&
    (!Number.isInteger(idTaller) || idTaller === null)
  ) {
    throw new Error("El taller seleccionado no es válido.");
  }

  const idsPiezas = [
    ...new Set(piezasSeleccionadas.map(Number)),
  ];

  if (
    idsPiezas.some(
      (id) => !Number.isInteger(id) || id <= 0
    )
  ) {
    throw new Error("Hay una pieza seleccionada no válida.");
  }

  const imagenSubidaRef: { current: ImagenCloudinary | null } = {
    current: null,
  };

  try {
    let url: string | null = null;

    if (imagen instanceof File && imagen.size > 0) {
      imagenSubidaRef.current = await subirImagenCloudinary(imagen);
      url = imagenSubidaRef.current.secure_url;

      if (url.length > 300) {
        throw new Error(
          "La URL de la imagen supera los 300 caracteres."
        );
      }
    }

    await prisma.$transaction(
      async (tx) => {
        const motoExistente = await tx.motos.findUnique({
          where: { matricula },
        });

        if (motoExistente) {
          throw new Error("Ya existe una moto con esa matrícula.");
        }

        const piezasEncontradas = idsPiezas.length > 0
          ? await tx.piezas.findMany({
              where: {
                id_pieza: { in: idsPiezas },
              },
              select: {
                id_pieza: true,
                nombre: true,
                matriculas_motos: true,
              },
            })
          : [];

        if (piezasEncontradas.length !== idsPiezas.length) {
          throw new Error(
            "Alguna de las piezas seleccionadas no existe."
          );
        }

        const nombresPiezas = piezasEncontradas.map(
          (pieza) =>
            pieza.nombre ?? `Pieza ${pieza.id_pieza}`
        );

        if (idTaller !== null) {
          const taller = await tx.talleres.findUnique({
            where: { id: idTaller },
          });

          if (!taller) {
            throw new Error("El taller seleccionado no existe.");
          }

          await tx.talleres.update({
            where: { id: idTaller },
            data: {
              matricula_motos: {
                set: [
                  ...new Set([
                    ...taller.matricula_motos,
                    matricula,
                  ]),
                ],
              },
            },
          });
        }

        await tx.motos.create({
          data: {
            matricula,
            nombre: nombre || null,
            marca: marca || null,
            descripcion: descripcion || null,
            id_taller: idTaller,
            piezas: nombresPiezas,
            url,
          },
        });

        // Sincronizar las matrículas de las piezas seleccionadas.
        for (const pieza of piezasEncontradas) {
          await tx.piezas.update({
            where: {
              id_pieza: pieza.id_pieza,
            },
            data: {
              matriculas_motos: {
                set: [
                  ...new Set([
                    ...pieza.matriculas_motos,
                    matricula,
                  ]),
                ],
              },
            },
          });
        }
      },
      {
        maxWait: 10000,
        timeout: 20000,
      }
    );
  } catch (error) {
    const imagenSubida = imagenSubidaRef.current;

    if (imagenSubida) {
      try {
        await cloudinary.uploader.destroy(imagenSubida.public_id);
      } catch (errorCloudinary) {
        console.error(
          "No se pudo eliminar la imagen:",
          errorCloudinary
        );
      }
    }

    throw error;
  }

  revalidatePath("/motos");
  revalidatePath("/talleres");
  revalidatePath("/piezas");

  redirect("/motos");
}

// MODIFICAR ASIGNACIÓN DE MOTO
export async function modificarAsignacionMoto(formData: FormData) {
  const matricula = String(formData.get("matricula") ?? "").trim();
  const idTallerTexto = String(formData.get("id_taller") ?? "").trim();

  const idTaller = idTallerTexto ? Number(idTallerTexto) : null;

  if (!matricula) {
    throw new Error("La matrícula es obligatoria.");
  }

  if (
    idTallerTexto &&
    (!Number.isInteger(idTaller) || idTaller === null)
  ) {
    throw new Error("El taller seleccionado no es válido.");
  }

  await prisma.$transaction(
    async (tx) => {
      const moto = await tx.motos.findUnique({
        where: { matricula },
      });

      if (!moto) {
        throw new Error("No se ha encontrado la moto.");
      }

      if (idTaller !== null) {
        const tallerNuevo = await tx.talleres.findUnique({
          where: { id: idTaller },
        });

        if (!tallerNuevo) {
          throw new Error("El taller seleccionado no existe.");
        }
      }

      // Eliminar la matrícula de todos los talleres que la tengan.
      const talleresAnteriores = await tx.talleres.findMany({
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

      for (const taller of talleresAnteriores) {
        await tx.talleres.update({
          where: { id: taller.id },
          data: {
            matricula_motos: {
              set: taller.matricula_motos.filter(
                (mat) => mat !== matricula
              ),
            },
          },
        });
      }

      // Añadir la matrícula al nuevo taller.
      if (idTaller !== null) {
        const taller = await tx.talleres.findUnique({
          where: { id: idTaller },
        });

        if (!taller) {
          throw new Error("El taller seleccionado no existe.");
        }

        await tx.talleres.update({
          where: { id: idTaller },
          data: {
            matricula_motos: {
              set: [
                ...new Set([
                  ...taller.matricula_motos,
                  matricula,
                ]),
              ],
            },
          },
        });
      }

      await tx.motos.update({
        where: { matricula },
        data: {
          id_taller: idTaller,
        },
      });
    },
    {
      maxWait: 10000,
      timeout: 20000,
    }
  );

  revalidatePath("/motos");
  revalidatePath("/talleres");
}

// MODIFICAR MOTO
export async function modificarMoto(formData: FormData) {
  const matricula = String(formData.get("matricula") ?? "").trim();
  const nombre = String(formData.get("nombre") ?? "").trim();
  const marca = String(formData.get("marca") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const idTallerTexto = String(formData.get("id_taller") ?? "").trim();

  const piezasSeleccionadas = [
    ...new Set(
      formData
        .getAll("piezas")
        .map((valor) => String(valor).trim())
        .filter(Boolean)
    ),
  ];

  const imagen = formData.get("imagen");

  if (!matricula) {
    throw new Error("La matrícula es obligatoria.");
  }

  if (
    imagen instanceof File &&
    imagen.size > 0 &&
    !validarImagen(imagen)
  ) {
    throw new Error(
      "La imagen debe ser JPG, PNG, WEBP o GIF y no superar los 5 MB."
    );
  }

  const idTaller = idTallerTexto ? Number(idTallerTexto) : null;

  if (
    idTallerTexto &&
    (!Number.isInteger(idTaller) || idTaller === null)
  ) {
    throw new Error("El taller seleccionado no es válido.");
  }

  const idsPiezas = [
    ...new Set(piezasSeleccionadas.map(Number)),
  ];

  if (
    idsPiezas.some(
      (id) => !Number.isInteger(id) || id <= 0
    )
  ) {
    throw new Error("Hay una pieza seleccionada no válida.");
  }

  const imagenSubidaRef: { current: ImagenCloudinary | null } = {
    current: null,
  };

  try {
    let nuevaUrl: string | null = null;

    if (imagen instanceof File && imagen.size > 0) {
      imagenSubidaRef.current = await subirImagenCloudinary(imagen);
      nuevaUrl = imagenSubidaRef.current.secure_url;

      if (nuevaUrl.length > 300) {
        throw new Error(
          "La URL de la imagen supera los 300 caracteres."
        );
      }
    }

    await prisma.$transaction(
      async (tx) => {
        const moto = await tx.motos.findUnique({
          where: { matricula },
        });

        if (!moto) {
          throw new Error("No se ha encontrado la moto.");
        }

        // Comprobar el taller seleccionado.
        if (idTaller !== null) {
          const tallerNuevo = await tx.talleres.findUnique({
            where: { id: idTaller },
          });

          if (!tallerNuevo) {
            throw new Error("El taller seleccionado no existe.");
          }

          if (
            moto.id_taller !== null &&
            moto.id_taller !== idTaller
          ) {
            throw new Error(
              "La moto pertenece a otro taller. Desasígnala primero."
            );
          }
        }

        // Comprobar las piezas seleccionadas.
        const piezasEncontradas = idsPiezas.length > 0
          ? await tx.piezas.findMany({
              where: {
                id_pieza: {
                  in: idsPiezas,
                },
              },
              select: {
                id_pieza: true,
                nombre: true,
              },
            })
          : [];

        if (piezasEncontradas.length !== idsPiezas.length) {
          throw new Error(
            "Alguna de las piezas seleccionadas no existe."
          );
        }

        const nombresPiezas = piezasEncontradas.map(
          (pieza) =>
            pieza.nombre ?? `Pieza ${pieza.id_pieza}`
        );

        // SINCRONIZAR TALLERES.
        // Quitar primero la matrícula de todos los talleres.
        const talleresConMoto = await tx.talleres.findMany({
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

        for (const taller of talleresConMoto) {
          await tx.talleres.update({
            where: {
              id: taller.id,
            },
            data: {
              matricula_motos: {
                set: taller.matricula_motos.filter(
                  (mat) => mat !== matricula
                ),
              },
            },
          });
        }

        // Añadir al taller seleccionado.
        if (idTaller !== null) {
          const tallerNuevo = await tx.talleres.findUnique({
            where: {
              id: idTaller,
            },
          });

          if (!tallerNuevo) {
            throw new Error("El taller seleccionado no existe.");
          }

          await tx.talleres.update({
            where: {
              id: idTaller,
            },
            data: {
              matricula_motos: {
                set: [
                  ...new Set([
                    ...tallerNuevo.matricula_motos,
                    matricula,
                  ]),
                ],
              },
            },
          });
        }

        // SINCRONIZAR PIEZAS.
        // Quitar la matrícula de todas las piezas anteriores.
        const piezasAnteriores = await tx.piezas.findMany({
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

        for (const pieza of piezasAnteriores) {
          await tx.piezas.update({
            where: {
              id_pieza: pieza.id_pieza,
            },
            data: {
              matriculas_motos: {
                set: pieza.matriculas_motos.filter(
                  (mat) => mat !== matricula
                ),
              },
            },
          });
        }

        // Volver a añadir la matrícula únicamente a las piezas seleccionadas.
        for (const idPieza of idsPiezas) {
          const pieza = await tx.piezas.findUnique({
            where: {
              id_pieza: idPieza,
            },
            select: {
              matriculas_motos: true,
            },
          });

          if (!pieza) {
            throw new Error(
              "No se ha encontrado una pieza seleccionada."
            );
          }

          await tx.piezas.update({
            where: {
              id_pieza: idPieza,
            },
            data: {
              matriculas_motos: {
                set: [
                  ...new Set([
                    ...pieza.matriculas_motos,
                    matricula,
                  ]),
                ],
              },
            },
          });
        }

        // ACTUALIZAR LA MOTO.
        // Si no se selecciona ninguna pieza, se guarda [].
        await tx.motos.update({
          where: {
            matricula,
          },
          data: {
            nombre: nombre || null,
            marca: marca || null,
            descripcion: descripcion || null,
            id_taller: idTaller,
            piezas: nombresPiezas,
            url: nuevaUrl ?? moto.url,
          },
        });
      },
      {
        maxWait: 10000,
        timeout: 20000,
      }
    );
  } catch (error) {
    const imagenSubida = imagenSubidaRef.current;

    if (imagenSubida) {
      try {
        await cloudinary.uploader.destroy(imagenSubida.public_id);
      } catch (errorCloudinary) {
        console.error(
          "No se pudo eliminar la imagen nueva:",
          errorCloudinary
        );
      }
    }

    throw error;
  }

  revalidatePath("/motos");
  revalidatePath("/talleres");
  revalidatePath("/piezas");

  redirect("/motos");
}

// ELIMINAR MOTO
// Se impide eliminar una moto si todavía tiene relaciones.
export async function eliminarMoto(formData: FormData) {
  const matricula = String(formData.get("matricula") ?? "").trim();

  if (!matricula) {
    throw new Error("La matrícula es obligatoria.");
  }

  await prisma.$transaction(
    async (tx) => {
      const moto = await tx.motos.findUnique({
        where: { matricula },
      });

      if (!moto) {
        throw new Error("No se ha encontrado la moto.");
      }

      const tallerRelacionado = await tx.talleres.findFirst({
        where: {
          OR: [
            ...(moto.id_taller !== null
              ? [{ id: moto.id_taller }]
              : []),
            {
              matricula_motos: {
                has: matricula,
              },
            },
          ],
        },
      });

      if (tallerRelacionado || moto.id_taller !== null) {
        throw new Error(
          "No puedes eliminar esta moto porque está relacionada con un taller. Primero debes desasignarla."
        );
      }

      const piezaRelacionada = await tx.piezas.findFirst({
        where: {
          matriculas_motos: {
            has: matricula,
          },
        },
      });

      if (
        piezaRelacionada ||
        moto.piezas.length > 0
      ) {
        throw new Error(
          "No puedes eliminar esta moto porque tiene piezas relacionadas. Primero debes desasignarlas."
        );
      }

      await tx.motos.delete({
        where: { matricula },
      });
    },
    {
      maxWait: 10000,
      timeout: 20000,
    }
  );

  revalidatePath("/motos");
  revalidatePath("/talleres");
  revalidatePath("/piezas");
}
