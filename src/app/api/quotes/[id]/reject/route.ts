import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma, { serializeDecimal } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Autenticação necessária' },
        { status: 401 }
      )
    }

    const { id } = await params

    const quote = await prisma.quote.findUnique({
      where: { id },
      include: {
        quoteRequest: {
          include: {
            customer: true,
          },
        },
      },
    })

    if (!quote) {
      return NextResponse.json(
        { error: 'Orçamento não encontrado' },
        { status: 404 }
      )
    }

    // Verify the customer owns this quote request
    if (quote.quoteRequest.customer.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Você não tem permissão para rejeitar este orçamento' },
        { status: 403 }
      )
    }

    if (quote.status !== 'SENT') {
      return NextResponse.json(
        { error: `Orçamento já está com status: ${quote.status}` },
        { status: 400 }
      )
    }

    const updatedQuote = await prisma.quote.update({
      where: { id },
      data: { status: 'REJECTED' },
    })

    return NextResponse.json({
      quote: serializeDecimal(updatedQuote),
      message: 'Orçamento rejeitado.',
    })
  } catch (error) {
    console.error('Error rejecting quote:', error)
    return NextResponse.json(
      { error: 'Erro ao rejeitar orçamento' },
      { status: 500 }
    )
  }
}
