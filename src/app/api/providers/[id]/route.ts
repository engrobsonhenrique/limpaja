import { NextRequest, NextResponse } from 'next/server'
import prisma, { serializeDecimal } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const provider = await prisma.provider.findUnique({
      where: { id },
      select: {
        id: true,
        companyName: true,
        bio: true,
        profilePhotoUrl: true,
        phone: true,
        address: true,
        website: true,
        locationLat: true,
        locationLng: true,
        averageRating: true,
        totalReviews: true,
        createdAt: true,
        services: {
          select: {
            id: true,
            serviceType: true,
            details: true,
          },
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            customer: {
              select: {
                user: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    })

    if (!provider) {
      return NextResponse.json(
        { error: 'Prestador não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json(serializeDecimal(provider))
  } catch (error) {
    console.error('Error fetching provider:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar prestador' },
      { status: 500 }
    )
  }
}
