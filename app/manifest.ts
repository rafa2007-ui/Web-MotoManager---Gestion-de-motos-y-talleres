
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Ride Smart - Gestión de motos y talleres",
    short_name: "Ride Smart",
    description: "Aplicación para gestionar motos, talleres y piezas.",
    start_url: "/",
    display: "standalone",
    background_color: "#171412",
    theme_color: "#171412",
    orientation: "portrait",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
