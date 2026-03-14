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

    // Get the quote and verify ownership
    const quote = await prisma.quote.findUnique({
      where: { id },
      include: {
        quoteRequest: {
          include: {
            customer: true,
          },
        },
        provider: {
          include: {
            user: {
              select: {
                email: true,
              },
            },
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
        { error: 'Você não tem permissão para aprovar este orçamento' },
        { status: 403 }
      )
    }

    if (quote.status !== 'SENT') {
      return NextResponse.json(
        { error: `Orçamento já está com status: ${quote.status}` },
        { status: 400 }
      )
    }

    // Approve the quote and reject all other quotes for the same request
    const updatedQuote = await prisma.$transaction(async (tx) => {
      const approved = await tx.quote.update({
        where: { id },
        data: { status: 'APPROVED', approvedAt: new Date() },
      })

      // Reject other pending quotes for the same request
      await tx.quote.updateMany({
        where: {
          quoteRequestId: quote.quoteRequestId,
          id: { not: id },
          status: 'SENT',
        },
        data: { status: 'REJECTED' },
      })

      // Update quote request status
      await tx.quoteRequest.update({
        where: { id: quote.quoteRequestId },
        data: { status: 'APPROVED' },
      })

      return approved
    })

    // Return provider full contact details upon approval
    const providerDetails = {
      id: quote.provider.id,
      companyName: quote.provider.companyName,
      phone: quote.provider.phone,
      email: quote.provider.user.email,
      address: quote.provider.address,
      website: quote.provider.website,
    }

    return NextResponse.json({
      quote: serializeDecimal(updatedQuote),
      provider: providerDetails,
      message: 'Orçamento aprovado! Aqui estão os dados de contato do prestador.',
    })
  } catch (error) {
    console.error('Error approving quote:', error)
    return NextResponse.json(
      { error: 'Erro ao aprovar orçamento' },
      { status: 500 }
    )
  }
}
