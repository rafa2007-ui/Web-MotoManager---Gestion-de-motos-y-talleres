
import Link from "next/link";

const sections = [
  {
    number: "01",
    icon: "🔧",
    title: "Talleres",
    description:
      "Administra los talleres mecánicos, consulta sus datos y organiza la información de cada establecimiento.",
    href: "/talleres",
    action: "Gestionar talleres",
  },
  {
    number: "02",
    icon: "🏍️",
    title: "Motos",
    description:
      "Controla las motocicletas registradas, consulta sus características y gestiona toda su información.",
    href: "/motos",
    action: "Gestionar motos",
  },
  {
    number: "03",
    icon: "⚙️",
    title: "Piezas",
    description:
      "Organiza el catálogo de piezas, consulta el inventario y controla los repuestos disponibles.",
    href: "/piezas",
    action: "Gestionar piezas",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#101214] text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#151719]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-6 md:px-16">
          <Link
            href="/"
            className="group flex items-center gap-3 text-xl font-black tracking-wider"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-500 text-xl text-black shadow-lg shadow-orange-500/20 transition duration-300 group-hover:rotate-6">
              M
            </span>

            <span>
              MOTO<span className="text-orange-500">MANAGER</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-10 text-sm font-medium text-gray-400 md:flex">
            <a
              href="#inicio"
              className="transition hover:text-orange-500"
            >
              Inicio
            </a>
            <a
              href="#gestion"
              className="transition hover:text-orange-500"
            >
              Gestión
            </a>
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            <span className="h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_10px_#f97316]" />
            <span className="text-[10px] font-semibold tracking-[3px] text-gray-500">
              PANEL DE ADMINISTRACIÓN
            </span>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section
        id="inicio"
        className="relative isolate flex min-h-[560px] items-center overflow-hidden bg-[radial-gradient(ellipse_at_85%_45%,#30231b_0%,transparent_45%)] px-6 py-24 md:px-16"
      >
        {/* Decoración de fondo */}
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-20">
          <div className="absolute right-0 top-0 h-full w-1/2 bg-[linear-gradient(120deg,transparent_45%,rgba(249,115,22,0.08)_100%)]" />
          <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-orange-500/30 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1600px]">
          <div className="max-w-3xl">
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-orange-500/20 bg-orange-500/5 px-5 py-3">
              <span className="h-2 w-2 animate-pulse rounded-full bg-orange-500 shadow-[0_0_12px_#f97316]" />
              <span className="text-[10px] font-bold tracking-[3px] text-orange-400">
                SISTEMA DE GESTIÓN MECÁNICA
              </span>
            </div>

            <h1 className="text-5xl font-black leading-[1.08] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
              Todo bajo control.
              <br />
              <span className="text-orange-500">En marcha.</span>
            </h1>

            <p className="mt-8 max-w-xl text-base leading-8 text-gray-400 md:text-lg">
              Gestiona talleres, motocicletas y piezas desde un único lugar.
              Simplifica el trabajo y mantén todo organizado.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <a
                href="#gestion"
                className="group inline-flex items-center gap-8 rounded-lg bg-orange-500 px-7 py-4 text-sm font-bold text-black shadow-lg shadow-orange-500/10 transition duration-300 hover:-translate-y-1 hover:bg-orange-400 hover:shadow-orange-500/20"
              >
                Explorar panel
                <span className="text-xl transition-transform duration-300 group-hover:translate-y-1">
                  ↓
                </span>
              </a>

              <span className="text-xs tracking-widest text-gray-500">
                ORGANIZA · CONTROLA · AVANZA
              </span>
            </div>
          </div>

          {/* ELEMENTO DECORATIVO */}
          <div className="absolute right-[5%] top-1/2 hidden h-80 w-80 -translate-y-1/2 items-center justify-center rounded-full border border-orange-500/20 shadow-[0_0_0_35px_rgba(249,115,22,0.025),0_0_0_70px_rgba(249,115,22,0.015)] lg:flex">
            <div className="absolute inset-5 rounded-full border border-dashed border-orange-500/20" />

            <div className="rotate-[-8deg] text-center">
              <span className="block text-5xl font-black tracking-[6px]">
                RIDE
              </span>
              <span className="block text-6xl font-black text-orange-500">
                SMART.
              </span>
              <span className="mt-4 block text-[10px] font-semibold tracking-[5px] text-gray-400">
                MANAGE BETTER.
              </span>
            </div>

            <span className="absolute bottom-8 right-3 text-[10px] font-semibold tracking-widest text-gray-500">
              MM / 01
            </span>

            <span className="absolute left-5 top-12 h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_12px_#f97316]" />
          </div>
        </div>
      </section>

      {/* GESTIÓN */}
      <section
        id="gestion"
        className="mx-auto max-w-[1600px] px-6 py-20 md:px-16 md:py-24"
      >
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[3px] text-orange-500">
              <span className="h-px w-8 bg-orange-500" />
              ÁREA DE TRABAJO
            </span>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              ¿Qué deseas gestionar?
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Selecciona uno de los módulos para comenzar.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-lg border border-white/10 bg-[#1b1e20] px-5 py-3 sm:self-auto">
            <span className="text-2xl font-black text-orange-500">
              03
            </span>
            <span className="text-[10px] font-bold tracking-[2px] text-gray-500">
              MÓDULOS
              <br />
              DISPONIBLES
            </span>
          </div>
        </div>

        {/* TARJETAS */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => (
            <article
              key={section.number}
              className="group relative flex min-h-[340px] flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1b1e20] p-7 transition-all duration-300 hover:-translate-y-2 hover:border-orange-500/70 hover:bg-[#202426] hover:shadow-[0_18px_45px_rgba(0,0,0,0.25)] md:p-8"
            >
              {/* Línea decorativa */}
              <div className="absolute left-0 top-0 h-1 w-0 bg-orange-500 transition-all duration-500 group-hover:w-full" />

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-[3px] text-gray-500">
                  {section.number} / 03
                </span>

                <span className="grid h-14 w-14 place-items-center rounded-xl border border-orange-500/10 bg-orange-500/10 text-3xl transition duration-300 group-hover:scale-110 group-hover:border-orange-500/30 group-hover:bg-orange-500/15">
                  {section.icon}
                </span>
              </div>

              <div className="mt-9 flex-1">
                <h3 className="text-2xl font-black tracking-tight transition-colors group-hover:text-orange-500">
                  {section.title}
                </h3>

                <div className="mt-4 h-0.5 w-10 rounded-full bg-orange-500/70 transition-all duration-300 group-hover:w-16" />

                <p className="mt-5 text-sm leading-7 text-gray-400">
                  {section.description}
                </p>
              </div>

              <Link
                href={section.href}
                className="mt-8 flex items-center justify-between rounded-lg border border-white/15 bg-white/[0.02] px-5 py-4 text-sm font-bold transition-all duration-300 hover:border-orange-500 hover:bg-orange-500 hover:text-black"
              >
                {section.action}

                <span className="text-xl text-orange-500 transition duration-300 group-hover:translate-x-1 group-hover:text-black">
                  →
                </span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#151719]">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 px-6 py-8 text-center md:flex-row md:px-16 md:text-left">
          <span className="text-[10px] font-semibold tracking-[2px] text-gray-500">
            © 2026 MOTOMANAGER
          </span>

          <span className="text-[10px] font-semibold tracking-[2px] text-gray-500">
            GESTIÓN INTELIGENTE DE TALLERES
          </span>

          <span className="text-[10px] font-bold tracking-[3px] text-orange-500">
            MM.
          </span>
        </div>
      </footer>
    </main>
  );
}
