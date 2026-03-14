import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma, { serializeDecimal } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    const radius = searchParams.get('radius')
    const services = searchParams.get('services')

    if (!lat || !lng) {
      return NextResponse.json(
        { error: 'Parâmetros lat e lng são obrigatórios' },
        { status: 400 }
      )
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lng)
    const radiusKm = radius ? parseFloat(radius) : 25

    if (isNaN(latitude) || isNaN(longitude)) {
      return NextResponse.json(
        { error: 'Coordenadas inválidas' },
        { status: 400 }
      )
    }

    // Haversine formula in raw SQL to find providers within radius
    let serviceFilter = ''
    const params: (number | string)[] = [latitude, longitude, radiusKm]

    if (services) {
      const serviceList = services.split(',').map((s) => s.trim())
      const placeholders = serviceList.map((_, i) => `$${i + 4}`).join(', ')
      serviceFilter = `AND p.id IN (
        SELECT ps."providerId" FROM "ProviderService" ps
        WHERE ps."serviceType" IN (${placeholders})
      )`
      params.push(...serviceList)
    }

    const providers = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
      `
      SELECT
        p.id,
        p."companyName",
        p.bio,
        p."profilePhotoUrl",
        p."locationLat",
        p."locationLng",
        p.phone,
        p.address,
        p.website,
        p."averageRating",
        p."totalReviews",
        (
          6371 * acos(
            cos(radians($1::float)) * cos(radians(p."locationLat"))
            * cos(radians(p."locationLng") - radians($2::float))
            + sin(radians($1::float)) * sin(radians(p."locationLat"))
          )
        ) AS distance_km
      FROM "Provider" p
      JOIN "User" u ON u.id = p."userId"
      WHERE p."locationLat" IS NOT NULL
        AND p."locationLng" IS NOT NULL
        AND (
          6371 * acos(
            cos(radians($1::float)) * cos(radians(p."locationLat"))
            * cos(radians(p."locationLng") - radians($2::float))
            + sin(radians($1::float)) * sin(radians(p."locationLat"))
          )
        ) <= $3::float
        ${serviceFilter}
      ORDER BY distance_km ASC
      `,
      ...params
    )

    // Fetch services for each provider
    const providerIds = providers.map((p) => p.id as string)
    const providerServices = providerIds.length > 0
      ? await prisma.providerService.findMany({
          where: { providerId: { in: providerIds } },
          select: {
            providerId: true,
            serviceType: true,
            details: true,
          },
        })
      : []

    const servicesByProvider = providerServices.reduce(
      (acc, ps) => {
        if (!acc[ps.providerId]) acc[ps.providerId] = []
        acc[ps.providerId].push(ps)
        return acc
      },
      {} as Record<string, typeof providerServices>
    )

    const result = providers.map((p) => ({
      ...p,
      services: servicesByProvider[p.id as string] || [],
    }))

    return NextResponse.json(serializeDecimal(result))
  } catch (error) {
    console.error('Error fetching providers:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar prestadores' },
      { status: 500 }
    )
  }
}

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
    const {
      companyName,
      nif,
      bio,
      phone,
      address,
      email,
      city,
      district,
      postalCode,
      locationLat,
      locationLng,
      website,
      profilePhotoUrl,
      serviceTypes,
    } = body

    if (!companyName || !phone || !address || !nif || !email) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: companyName, phone, address, nif, email' },
        { status: 400 }
      )
    }

    const provider = await prisma.provider.create({
      data: {
        userId: session.user.id,
        companyName,
        nif,
        email,
        bio,
        phone,
        address,
        website,
        profilePhotoUrl,
        locationLat: locationLat ? parseFloat(locationLat) : null,
        locationLng: locationLng ? parseFloat(locationLng) : null,
        services: serviceTypes?.length
          ? {
              create: serviceTypes.map((serviceType: string) => ({
                serviceType,
              })),
            }
          : undefined,
      },
      include: {
        services: true,
      },
    })

    // Update user role to PROVIDER
    await prisma.user.update({
      where: { id: session.user.id },
      data: { role: 'PROVIDER' },
    })

    return NextResponse.json(provider, { status: 201 })
  } catch (error) {
    console.error('Error creating provider:', error)
    return NextResponse.json(
      { error: 'Erro ao criar prestador' },
      { status: 500 }
    )
  }
}
