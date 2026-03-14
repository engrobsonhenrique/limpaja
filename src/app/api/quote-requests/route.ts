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

    const body = await request.json()
    const { address, postalCode, city, district, items, providerIds } = body

    if (!address || !items || !providerIds || providerIds.length === 0) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: address, items, providerIds' },
        { status: 400 }
      )
    }

    // Ensure customer record exists
    let customer = await prisma.customer.findUnique({
      where: { userId: session.user.id },
    })

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          userId: session.user.id,
          fullName: session.user.name || '',
          email: session.user.email || '',
        },
      })

      // Update user role if needed
      await prisma.user.update({
        where: { id: session.user.id },
        data: { role: 'CUSTOMER' },
      })
    }

    // Create QuoteRequest and QuoteRequestProvider records in a transaction
    const quoteRequest = await prisma.$transaction(async (tx) => {
      const qr = await tx.quoteRequest.create({
        data: {
          customerId: customer.id,
          address,
          postalCode: postalCode || '',
          city: city || '',
          district: district || '',
          items: items,
        },
      })

      await tx.quoteRequestProvider.createMany({
        data: providerIds.map((providerId: string) => ({
          quoteRequestId: qr.id,
          providerId,
        })),
      })

      return tx.quoteRequest.findUnique({
        where: { id: qr.id },
        include: {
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
        },
      })
    })

    return NextResponse.json(quoteRequest, { status: 201 })
  } catch (error) {
    console.error('Error creating quote request:', error)
    return NextResponse.json(
      { error: 'Erro ao criar solicitação de orçamento' },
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

    const customer = await prisma.customer.findUnique({
      where: { userId: session.user.id },
    })

    if (!customer) {
      return NextResponse.json([])
    }

    const quoteRequests = await prisma.quoteRequest.findMany({
      where: { customerId: customer.id },
      include: {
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
          select: {
            id: true,
            totalAmount: true,
            status: true,
            createdAt: true,
            provider: {
              select: {
                id: true,
                companyName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(serializeDecimal(quoteRequests))
  } catch (error) {
    console.error('Error fetching quote requests:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar solicitações de orçamento' },
      { status: 500 }
    )
  }
}
