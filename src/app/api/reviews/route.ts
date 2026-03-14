import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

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
    const { providerId, quoteId, rating, comment } = body

    if (!providerId || !rating) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: providerId, rating' },
        { status: 400 }
      )
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating deve ser entre 1 e 5' },
        { status: 400 }
      )
    }

    // Verify user is a customer
    const customer = await prisma.customer.findUnique({
      where: { userId: session.user.id },
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Apenas clientes podem avaliar prestadores' },
        { status: 403 }
      )
    }

    // Verify customer has an approved quote with this provider
    const approvedQuote = await prisma.quote.findFirst({
      where: {
        providerId,
        status: 'APPROVED',
        quoteRequest: {
          customerId: customer.id,
        },
        ...(quoteId ? { id: quoteId } : {}),
      },
    })

    if (!approvedQuote) {
      return NextResponse.json(
        { error: 'Você precisa ter um orçamento aprovado com este prestador para avaliá-lo' },
        { status: 403 }
      )
    }

    // Check if already reviewed this provider for this quote
    if (quoteId) {
      const existingReview = await prisma.review.findFirst({
        where: {
          customerId: customer.id,
          providerId,
          quoteId,
        },
      })

      if (existingReview) {
        return NextResponse.json(
          { error: 'Você já avaliou este prestador para este orçamento' },
          { status: 409 }
        )
      }
    }

    // Create review and update provider rating
    const review = await prisma.$transaction(async (tx) => {
      const newReview = await tx.review.create({
        data: {
          customerId: customer.id,
          providerId,
          quoteId: quoteId || approvedQuote.id,
          rating: parseInt(rating.toString()),
          comment,
        },
        include: {
          customer: {
            select: {
              user: {
                select: { name: true },
              },
            },
          },
        },
      })

      // Recalculate provider average rating
      const aggregation = await tx.review.aggregate({
        where: { providerId },
        _avg: { rating: true },
        _count: { rating: true },
      })

      await tx.provider.update({
        where: { id: providerId },
        data: {
          averageRating: aggregation._avg.rating || 0,
          totalReviews: aggregation._count.rating,
        },
      })

      return newReview
    })

    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    console.error('Error creating review:', error)
    return NextResponse.json(
      { error: 'Erro ao criar avaliação' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const providerId = searchParams.get('provider_id')

    if (!providerId) {
      return NextResponse.json(
        { error: 'Parâmetro provider_id é obrigatório' },
        { status: 400 }
      )
    }

    const reviews = await prisma.review.findMany({
      where: { providerId },
      include: {
        customer: {
          select: {
            user: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(reviews)
  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar avaliações' },
      { status: 500 }
    )
  }
}
