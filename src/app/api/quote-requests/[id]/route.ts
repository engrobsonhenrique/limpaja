import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma, { serializeDecimal } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Autenticacao necessaria' },
        { status: 401 }
      )
    }

    const { id } = await params

    const quoteRequest = await prisma.quoteRequest.findUnique({
      where: { id },
      include: {
        customer: true,
        providers: {
          include: {
            provider: {
              select: {
                id: true,
                companyName: true,
              },
            },
          },
        },
        quotes: {
          include: {
            provider: {
              select: {
                id: true,
                companyName: true,
                profilePhotoUrl: true,
                averageRating: true,
                phone: true,
                email: true,
                address: true,
                website: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!quoteRequest) {
      return NextResponse.json(
        { error: 'Pedido nao encontrado' },
        { status: 404 }
      )
    }

    // Check authorization: customer who owns the request OR a provider linked to it
    const isCustomer = quoteRequest.customer.userId === session.user.id

    const provider = await prisma.provider.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    })

    const isProvider = provider
      ? quoteRequest.providers.some((p) => p.providerId === provider.id)
      : false

    if (!isCustomer && !isProvider) {
      return NextResponse.json(
        { error: 'Sem permissao para ver este pedido' },
        { status: 403 }
      )
    }

    // Parse services from items JSON
    let services: string[] = []
    let serviceDetails: Record<string, Record<string, string>> | undefined
    try {
      const parsed = JSON.parse(quoteRequest.items)
      if (Array.isArray(parsed)) {
        services = parsed.map((item: { service?: string }) => item.service).filter(Boolean) as string[]
        const details: Record<string, Record<string, string>> = {}
        for (const item of parsed) {
          if (item.service && item.details) {
            details[item.service] = item.details
          }
        }
        if (Object.keys(details).length > 0) {
          serviceDetails = details
        }
      } else if (typeof parsed === 'object' && parsed.services) {
        services = parsed.services
      }
    } catch {
      // items might be stored differently
    }

    // Format quotes for the client view
    const quotes = quoteRequest.quotes.map((quote) => {
      let lineItems: { description: string; amount: number }[] = []
      try {
        lineItems = JSON.parse(quote.lineItems)
      } catch {
        // fallback
      }

      const result: Record<string, unknown> = {
        id: quote.id,
        provider_name: quote.provider.companyName,
        provider_id: quote.provider.id,
        provider_rating: quote.provider.averageRating,
        provider_photo: quote.provider.profilePhotoUrl,
        total_amount: serializeDecimal(quote.totalAmount),
        estimated_days: quote.estimatedDays ? parseInt(quote.estimatedDays) : null,
        validity_days: quote.validUntil
          ? Math.ceil((new Date(quote.validUntil).getTime() - new Date(quote.createdAt).getTime()) / (1000 * 60 * 60 * 24))
          : 15,
        notes: quote.notes,
        status: quote.status,
        line_items: lineItems,
        created_at: quote.createdAt.toISOString(),
      }

      // Only reveal provider contact details if the quote is approved
      if (quote.status === 'APPROVED') {
        result.provider_phone = quote.provider.phone
        result.provider_email = quote.provider.email
        result.provider_address = quote.provider.address
        result.provider_website = quote.provider.website
      }

      return result
    })

    // Response format compatible with both client and provider pages
    const response = {
      id: quoteRequest.id,
      created_at: quoteRequest.createdAt.toISOString(),
      services,
      service_details: serviceDetails,
      status: quoteRequest.status,
      notes: undefined as string | undefined,
      items: services.map((svc) => ({
        service: svc,
        details: serviceDetails?.[svc],
      })),
      client_city: quoteRequest.city || quoteRequest.district,
      quotes,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Error fetching quote request:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedido de orcamento' },
      { status: 500 }
    )
  }
}
