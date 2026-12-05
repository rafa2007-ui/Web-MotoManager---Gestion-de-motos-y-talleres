
"use client";

import { useActionState, useEffect, useRef } from "react";

type Props = {
  id: string;
  eliminarTaller: (
    estado: string | null,
    formData: FormData
  ) => Promise<string | null>;
};

export default function BotonEliminar({
  id,
  eliminarTaller,
}: Props) {
  const [mensaje, formAction, pendiente] = useActionState(
    eliminarTaller,
    null
  );

  const mensajeMostrado = useRef<string | null>(null);

  useEffect(() => {
    if (mensaje && mensajeMostrado.current !== mensaje) {
      mensajeMostrado.current = mensaje;
      window.alert(mensaje);
    }
  }, [mensaje]);

  return (
    <form
      action={formAction}
      onSubmit={(evento) => {
        const confirmar = window.confirm(
          "¿Estás seguro de que quieres eliminar este taller?"
        );

        if (!confirmar) {
          evento.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />

      <button
        type="submit"
        disabled={pendiente}
        className="w-full rounded-lg bg-red-600 px-4 py-2 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pendiente ? "Comprobando..." : "Eliminar"}
      </button>
    </form>
  );
}
