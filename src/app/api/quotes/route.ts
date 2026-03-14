import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma, { serializeDecimal } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Autenticação necessária' },
        { status: 401 }
      )
    }

    // Only providers can create quotes
    if (session.user.role !== 'PROVIDER' || !session.user.providerId) {
      return NextResponse.json(
        { error: 'Apenas prestadores podem enviar orçamentos' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      quoteRequestId,
      lineItems,
      travelCost,
      extraItems,
      totalAmount,
      notes,
      estimatedDays,
      validUntil,
    } = body

    if (!quoteRequestId || !totalAmount) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: quoteRequestId, totalAmount' },
        { status: 400 }
      )
    }

    // Verify the provider was invited to this quote request
    const quoteRequestProvider = await prisma.quoteRequestProvider.findFirst({
      where: {
        quoteRequestId,
        providerId: session.user.providerId,
      },
    })

    if (!quoteRequestProvider) {
      return NextResponse.json(
        { error: 'Você não foi solicitado para este orçamento' },
        { status: 403 }
      )
    }

    // Check if provider already submitted a quote for this request
    const existingQuote = await prisma.quote.findFirst({
      where: {
        quoteRequestId,
        providerId: session.user.providerId,
      },
    })

    if (existingQuote) {
      return NextResponse.json(
        { error: 'Você já enviou um orçamento para esta solicitação' },
        { status: 409 }
      )
    }

    const quote = await prisma.quote.create({
      data: {
        quoteRequestId,
        providerId: session.user.providerId,
        lineItems: typeof lineItems === 'string' ? lineItems : JSON.stringify(lineItems || []),
        travelCost: travelCost ? parseFloat(travelCost) : 0,
        extraItems: typeof extraItems === 'string' ? extraItems : JSON.stringify(extraItems || []),
        totalAmount: parseFloat(totalAmount),
        notes,
        estimatedDays: estimatedDays || null,
        validUntil: validUntil ? new Date(validUntil) : null,
      },
      include: {
        provider: {
          select: {
            id: true,
            companyName: true,
          },
        },
        quoteRequest: {
          select: {
            id: true,
            address: true,
            items: true,
          },
        },
      },
    })

    return NextResponse.json(serializeDecimal(quote), { status: 201 })
  } catch (error) {
    console.error('Error creating quote:', error)
    return NextResponse.json(
      { error: 'Erro ao criar orçamento' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Autenticação necessária' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const quoteRequestId = searchParams.get('quote_request_id')

    let quotes

    if (session.user.role === 'PROVIDER' && session.user.providerId) {
      // Provider sees their own quotes
      quotes = await prisma.quote.findMany({
        where: {
          providerId: session.user.providerId,
          ...(quoteRequestId ? { quoteRequestId } : {}),
        },
        include: {
          quoteRequest: {
            include: {
              customer: {
                select: {
                  user: {
                    select: { name: true },
                  },
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })
    } else {
      // Customer sees quotes for their requests
      const customer = await prisma.customer.findUnique({
        where: { userId: session.user.id },
      })

      if (!customer) {
        return NextResponse.json([])
      }

      quotes = await prisma.quote.findMany({
        where: {
          quoteRequest: {
            customerId: customer.id,
          },
          ...(quoteRequestId ? { quoteRequestId } : {}),
        },
        include: {
          provider: {
            select: {
              id: true,
              companyName: true,
              averageRating: true,
              totalReviews: true,
              profilePhotoUrl: true,
            },
          },
          quoteRequest: {
            select: {
              id: true,
              address: true,
              items: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })
    }

    return NextResponse.json(serializeDecimal(quotes))
  } catch (error) {
    console.error('Error fetching quotes:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar orçamentos' },
      { status: 500 }
    )
  }
}
