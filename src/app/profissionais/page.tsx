import Link from 'next/link'
import {
  ArrowRight,
  Users,
  TrendingUp,
  Shield,
  Star,
  CheckCircle,
  Zap,
  BarChart3,
  MessageSquare,
} from 'lucide-react'

export default function ProvidersLandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white">
            Para Profissionais
          </span>
          <h1 className="mt-8 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            Faca o seu negocio crescer com o LimpaJa
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-emerald-100/80">
            Junte-se a plataforma que conecta profissionais de higienizacao de
            estofados a clientes em todo o Portugal. Receba pedidos de orcamento
            qualificados e aumente a sua faturacao.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/prestador/registo"
              className="flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-emerald-900 transition-colors hover:bg-slate-50"
            >
              Comecar Agora
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href="#como-funciona"
              className="rounded-xl border border-white/20 bg-transparent px-8 py-4 text-base font-medium text-white transition-colors hover:border-white/40 hover:bg-white/5"
            >
              Saber Mais
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 sm:grid-cols-4 sm:px-6 lg:px-8">
          {[
            { value: '500+', label: 'Profissionais registados' },
            { value: '10.000+', label: 'Orcamentos enviados' },
            { value: '4.8', label: 'Avaliacao media' },
            { value: '18', label: 'Distritos cobertos' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-bold text-emerald-600">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Porque se juntar ao LimpaJa?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-500">
              Oferecemos tudo o que precisa para fazer o seu negocio crescer.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Users,
                title: 'Clientes qualificados',
                desc: 'Receba pedidos de orcamento de clientes reais que procuram ativamente os seus servicos.',
              },
              {
                icon: TrendingUp,
                title: 'Aumente a faturacao',
                desc: 'Os nossos profissionais reportam um aumento medio de 40% nos pedidos apos aderirem a plataforma.',
              },
              {
                icon: Shield,
                title: 'Perfil profissional',
                desc: 'Destaque-se com um perfil completo, galeria de trabalhos e avaliacoes de clientes.',
              },
              {
                icon: Zap,
                title: 'Resposta rapida',
                desc: 'Receba notificacoes instantaneas de novos pedidos e responda rapidamente.',
              },
              {
                icon: BarChart3,
                title: 'Controlo total',
                desc: 'Defina os seus precos, area de cobertura e servicos oferecidos.',
              },
              {
                icon: MessageSquare,
                title: 'Avaliacoes e reputacao',
                desc: 'Construa a sua reputacao online com avaliacoes verificadas de clientes satisfeitos.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                  <item.icon className="h-6 w-6 text-emerald-600" />
                </div>
                <h3 className="mb-2 text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="como-funciona" className="bg-white py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Como funciona para profissionais?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-500">
              Quatro passos simples para comecar a receber clientes.
            </p>
          </div>

          <div className="mt-14 space-y-6">
            {[
              {
                step: '1',
                title: 'Registe-se na plataforma',
                desc: 'Crie o seu perfil profissional com informacoes sobre a sua empresa, servicos oferecidos e area de cobertura.',
              },
              {
                step: '2',
                title: 'Receba pedidos de orcamento',
                desc: 'Quando um cliente procurar servicos na sua area, recebera uma notificacao com os detalhes do pedido.',
              },
              {
                step: '3',
                title: 'Envie o seu orcamento',
                desc: 'Analise o pedido e envie um orcamento personalizado atraves da nossa ferramenta de calculo.',
              },
              {
                step: '4',
                title: 'Conquiste o cliente',
                desc: 'Se o cliente aprovar o seu orcamento, recebera os dados de contacto para combinar o servico.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex gap-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white">
                  {item.step}
                </div>
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex-1">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-slate-50 py-24">
        <div className="mx-auto max-w-md px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Plano simples e transparente
          </h2>
          <p className="mt-4 text-slate-500">
            Sem taxas escondidas, sem comissoes por orcamento.
          </p>

          <div className="mt-10 rounded-2xl border-2 border-emerald-500 bg-white p-8 shadow-sm sm:p-10">
            <h3 className="text-lg font-semibold text-slate-900">
              Plano Profissional
            </h3>
            <div className="mt-5">
              <span className="text-5xl font-bold text-emerald-600">30&euro;</span>
              <span className="text-lg text-slate-400">/mes</span>
            </div>

            <div className="my-8 h-px bg-gray-200" />

            <ul className="space-y-3.5 text-left">
              {[
                'Pedidos de orcamento ilimitados',
                'Perfil publico completo',
                'Galeria de trabalhos',
                'Sistema de avaliacoes',
                'Notificacoes em tempo real',
                'Ferramenta de calculo de orcamentos',
                'Suporte dedicado',
              ].map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-3 text-sm text-slate-700"
                >
                  <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
                  {feature}
                </li>
              ))}
            </ul>

            <Link
              href="/prestador/registo"
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-base font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Comecar Agora
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              O que dizem os nossos profissionais
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              {
                name: 'Carlos Silva',
                company: 'CleanPro Lisboa',
                text: 'Desde que aderi ao LimpaJa, o numero de pedidos triplicou. A plataforma e muito intuitiva e os clientes sao serios.',
                rating: 5,
              },
              {
                name: 'Ana Ferreira',
                company: 'Brilho Total',
                text: 'A melhor decisao que tomei para o meu negocio. Os 30 euros por mes pagam-se facilmente com o primeiro servico do mes.',
                rating: 5,
              },
              {
                name: 'Miguel Santos',
                company: 'LimpaMax Porto',
                text: 'Excelente plataforma. O sistema de orcamentos e muito pratico e as avaliacoes dos clientes ajudam a conquistar novos trabalhos.',
                rating: 5,
              },
            ].map((testimonial) => (
              <div
                key={testimonial.name}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-center gap-0.5">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-slate-500">
                  &ldquo;{testimonial.text}&rdquo;
                </p>
                <div className="mt-5 border-t border-gray-200 pt-5">
                  <p className="text-sm font-semibold text-slate-900">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-slate-400">{testimonial.company}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-emerald-600 py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Pronto para fazer crescer o seu negocio?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
            Junte-se a centenas de profissionais que ja confiam no LimpaJa para
            receber novos clientes todos os dias.
          </p>
          <Link
            href="/prestador/registo"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-emerald-700 transition-colors hover:bg-slate-50"
          >
            Registar como Profissional
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  )
}
