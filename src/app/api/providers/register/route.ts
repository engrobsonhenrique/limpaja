import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      email,
      password,
      companyName,
      nif,
      bio,
      phone,
      address,
      locationLat,
      locationLng,
      website,
      profilePhotoUrl,
      serviceTypes,
    } = body

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: name, email, password' },
        { status: 400 }
      )
    }

    if (!companyName || !phone || !address || !nif) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: companyName, phone, address, nif' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email já cadastrado' },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user, provider, and provider services in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: 'PROVIDER',
        },
      })

      const provider = await tx.provider.create({
        data: {
          userId: user.id,
          companyName,
          nif,
          email,
          bio,
          phone,
          address,
          locationLat: locationLat ? parseFloat(locationLat) : null,
          locationLng: locationLng ? parseFloat(locationLng) : null,
          website,
          profilePhotoUrl,
        },
      })

      // Create ProviderService records
      if (serviceTypes && serviceTypes.length > 0) {
        await tx.providerService.createMany({
          data: serviceTypes.map((serviceType: string) => ({
            providerId: provider.id,
            serviceType,
          })),
        })
      }

      const providerWithServices = await tx.provider.findUnique({
        where: { id: provider.id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          services: true,
        },
      })

      return providerWithServices
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Error registering provider:', error)
    return NextResponse.json(
      { error: 'Erro ao registrar prestador' },
      { status: 500 }
    )
  }
}
