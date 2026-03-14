import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma, { serializeDecimal } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Autenticação necessária' },
        { status: 401 }
      )
    }

    const provider = await prisma.provider.findUnique({
      where: { userId: session.user.id },
    })

    if (!provider) {
      return NextResponse.json(
        { error: 'Perfil de prestador não encontrado' },
        { status: 404 }
      )
    }

    // Get quote request providers for this provider
    const quoteRequestProviders = await prisma.quoteRequestProvider.findMany({
      where: { providerId: provider.id },
      include: {
        quoteRequest: {
          include: {
            quotes: {
              where: { providerId: provider.id },
              select: { id: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    // Count quotes
    const quotesSent = await prisma.quote.count({
      where: { providerId: provider.id },
    })

    const quotesApproved = await prisma.quote.count({
      where: { providerId: provider.id, status: 'APPROVED' },
    })

    // Build recent requests
    const recentRequests = quoteRequestProviders.map((qrp) => {
      const qr = qrp.quoteRequest
      let services: string[] = []
      try {
        const parsed = JSON.parse(qr.items)
        services = Array.isArray(parsed)
          ? parsed.map((i: { serviceType?: string }) => i.serviceType).filter((s: string | undefined): s is string => !!s)
          : []
      } catch {
        // ignore
      }

      return {
        id: qr.id,
        createdAt: qr.createdAt.toISOString(),
        services,
        status: qr.status,
        client_city: qr.city,
        has_quoted: qr.quotes.length > 0,
      }
    })

    return NextResponse.json(
      serializeDecimal({
        totalRequests: quoteRequestProviders.length,
        quotesSent,
        quotesApproved,
        averageRating: provider.averageRating,
        reviewCount: provider.totalReviews,
        subscriptionStatus: provider.subscriptionStatus,
        recentRequests,
      })
    )
  } catch (error) {
    console.error('Error fetching provider dashboard:', error)
    return NextResponse.json(
      { error: 'Erro ao carregar painel' },
      { status: 500 }
    )
  }
}
