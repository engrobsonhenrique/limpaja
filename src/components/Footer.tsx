import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-block">
              <span className="text-xl font-bold text-white">
                Limpa<span className="text-emerald-400">Já</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              A plataforma que liga clientes a profissionais de higienização de
              estofados em Portugal.
            </p>
          </div>

          {/* Plataforma */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Plataforma
            </h3>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/#como-funciona"
                  className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                >
                  Como Funciona
                </Link>
              </li>
              <li>
                <Link
                  href="/pesquisa"
                  className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                >
                  Encontrar Profissionais
                </Link>
              </li>
              <li>
                <Link
                  href="/profissionais"
                  className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                >
                  Para Profissionais
                </Link>
              </li>
            </ul>
          </div>

          {/* Serviços */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Serviços
            </h3>
            <ul className="mt-5 space-y-3">
              <li>
                <span className="text-sm text-slate-400">
                  Limpeza de Sofás
                </span>
              </li>
              <li>
                <span className="text-sm text-slate-400">
                  Limpeza de Tapetes
                </span>
              </li>
              <li>
                <span className="text-sm text-slate-400">
                  Impermeabilização
                </span>
              </li>
              <li>
                <span className="text-sm text-slate-400">
                  Limpeza de Colchões
                </span>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Legal
            </h3>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/termos"
                  className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                >
                  Termos de Utilização
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidade"
                  className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                >
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link
                  href="/contacto"
                  className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                >
                  Contacto
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 border-t border-slate-800 pt-8">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} LimpaJá. Todos os direitos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
