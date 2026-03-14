import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const hashedPassword = hashSync("123456", 10);

  // ─── Provider Users ─────────────────────────────────────────────────────────

  const userProvider1 = await prisma.user.create({
    data: {
      name: "João Silva",
      email: "joao@limpatudo.pt",
      password: hashedPassword,
      role: "PROVIDER",
    },
  });

  const userProvider2 = await prisma.user.create({
    data: {
      name: "Ana Costa",
      email: "ana@brilhoclean.pt",
      password: hashedPassword,
      role: "PROVIDER",
    },
  });

  const userProvider3 = await prisma.user.create({
    data: {
      name: "Carlos Mendes",
      email: "carlos@estofadospro.pt",
      password: hashedPassword,
      role: "PROVIDER",
    },
  });

  // ─── Customer User ─────────────────────────────────────────────────────────

  const userCustomer = await prisma.user.create({
    data: {
      name: "Maria Fernandes",
      email: "maria@cliente.pt",
      password: hashedPassword,
      role: "CUSTOMER",
    },
  });

  // ─── Customer Record ────────────────────────────────────────────────────────

  const customer = await prisma.customer.create({
    data: {
      fullName: "Maria Fernandes",
      email: "maria@cliente.pt",
      phone: "+351 912 345 678",
      userId: userCustomer.id,
    },
  });

  // ─── Providers ──────────────────────────────────────────────────────────────

  const provider1 = await prisma.provider.create({
    data: {
      companyName: "LimpaTudo Lisboa",
      nif: "501234567",
      email: "joao@limpatudo.pt",
      phone: "+351 911 111 111",
      address: "Rua Augusta 100, 1100-053 Lisboa",
      website: "https://limpatudo.pt",
      bio: "Especialistas em limpeza de sofás, tapetes e estofados na zona de Lisboa. Mais de 10 anos de experiência ao seu serviço.",
      galleryPhotos: JSON.stringify([
        "/uploads/limpatudo-1.jpg",
        "/uploads/limpatudo-2.jpg",
        "/uploads/limpatudo-3.jpg",
      ]),
      locationLat: 38.7223,
      locationLng: -9.1393,
      coverageRadiusKm: 30,
      subscriptionStatus: "ACTIVE",
      subscriptionStartDate: new Date("2025-01-15"),
      averageRating: 4.8,
      totalReviews: 47,
      yearsExperience: 12,
      userId: userProvider1.id,
    },
  });

  const provider2 = await prisma.provider.create({
    data: {
      companyName: "BrilhoClean Porto",
      nif: "502345678",
      email: "ana@brilhoclean.pt",
      phone: "+351 922 222 222",
      address: "Avenida dos Aliados 50, 4000-066 Porto",
      website: "https://brilhoclean.pt",
      bio: "Serviços profissionais de limpeza e impermeabilização de estofados no Porto e arredores. Qualidade garantida.",
      galleryPhotos: JSON.stringify([
        "/uploads/brilhoclean-1.jpg",
        "/uploads/brilhoclean-2.jpg",
      ]),
      locationLat: 41.1579,
      locationLng: -8.6291,
      coverageRadiusKm: 25,
      subscriptionStatus: "ACTIVE",
      subscriptionStartDate: new Date("2025-03-01"),
      averageRating: 4.5,
      totalReviews: 32,
      yearsExperience: 8,
      userId: userProvider2.id,
    },
  });

  const provider3 = await prisma.provider.create({
    data: {
      companyName: "EstofadosPro Algarve",
      nif: "503456789",
      email: "carlos@estofadospro.pt",
      phone: "+351 933 333 333",
      address: "Rua de Santo António 25, 8000-283 Faro",
      bio: "Limpeza profissional de sofás e tapetes no Algarve. Atendemos toda a região com deslocação incluída.",
      galleryPhotos: JSON.stringify([
        "/uploads/estofadospro-1.jpg",
      ]),
      locationLat: 37.0194,
      locationLng: -7.9322,
      coverageRadiusKm: 50,
      subscriptionStatus: "ACTIVE",
      subscriptionStartDate: new Date("2025-06-10"),
      averageRating: 4.2,
      totalReviews: 18,
      yearsExperience: 5,
      userId: userProvider3.id,
    },
  });

  // ─── Provider Services ──────────────────────────────────────────────────────

  // LimpaTudo Lisboa
  await prisma.providerService.createMany({
    data: [
      { providerId: provider1.id, serviceType: "SOFA_CLEANING", details: "Limpeza profunda de sofás em tecido e couro" },
      { providerId: provider1.id, serviceType: "CARPET_CLEANING", details: "Limpeza de tapetes e alcatifas" },
      { providerId: provider1.id, serviceType: "SOFA_WATERPROOFING", details: "Impermeabilização de sofás com garantia de 1 ano" },
    ],
  });

  // BrilhoClean Porto
  await prisma.providerService.createMany({
    data: [
      { providerId: provider2.id, serviceType: "SOFA_CLEANING", details: "Higienização completa de sofás" },
      { providerId: provider2.id, serviceType: "SOFA_WATERPROOFING", details: "Impermeabilização profissional" },
      { providerId: provider2.id, serviceType: "MATTRESS_CLEANING", details: "Limpeza e desinfecção de colchões" },
    ],
  });

  // EstofadosPro Algarve
  await prisma.providerService.createMany({
    data: [
      { providerId: provider3.id, serviceType: "SOFA_CLEANING", details: "Limpeza de sofás a seco e a húmido" },
      { providerId: provider3.id, serviceType: "CARPET_CLEANING", details: "Lavagem de tapetes persas e modernos" },
      { providerId: provider3.id, serviceType: "CAR_UPHOLSTERY", details: "Limpeza de estofados de automóveis" },
    ],
  });

  // ─── Quote Request ──────────────────────────────────────────────────────────

  const quoteRequest = await prisma.quoteRequest.create({
    data: {
      customerId: customer.id,
      address: "Rua das Flores 42, 1200-195 Lisboa",
      postalCode: "1200-195",
      city: "Lisboa",
      district: "Lisboa",
      locationLat: 38.7139,
      locationLng: -9.1394,
      items: JSON.stringify([
        { serviceType: "SOFA_CLEANING", quantity: 1, description: "Sofá de 3 lugares em tecido bege, com manchas de café" },
        { serviceType: "CARPET_CLEANING", quantity: 2, description: "Dois tapetes de sala, 2x3m cada" },
      ]),
      status: "PENDING",
    },
  });

  // Link provider1 to the quote request
  await prisma.quoteRequestProvider.create({
    data: {
      quoteRequestId: quoteRequest.id,
      providerId: provider1.id,
    },
  });

  // ─── Quote ──────────────────────────────────────────────────────────────────

  const quote = await prisma.quote.create({
    data: {
      quoteRequestId: quoteRequest.id,
      providerId: provider1.id,
      lineItems: JSON.stringify([
        { description: "Limpeza de sofá 3 lugares", price: 80 },
        { description: "Limpeza de tapete 2x3m (x2)", price: 120 },
      ]),
      travelCost: 15,
      totalAmount: 215,
      notes: "Preço inclui produtos ecológicos. Tempo estimado: 3 horas.",
      estimatedDays: "2-3 dias úteis",
      validUntil: new Date("2026-04-15"),
      status: "SENT",
    },
  });

  // ─── Reviews ────────────────────────────────────────────────────────────────

  // We need a second quote (completed) for the second review
  const quoteRequest2 = await prisma.quoteRequest.create({
    data: {
      customerId: customer.id,
      address: "Avenida da Liberdade 10, 1250-145 Lisboa",
      postalCode: "1250-145",
      city: "Lisboa",
      district: "Lisboa",
      locationLat: 38.7196,
      locationLng: -9.1423,
      items: JSON.stringify([
        { serviceType: "SOFA_WATERPROOFING", quantity: 1, description: "Impermeabilização de sofá de canto" },
      ]),
      status: "COMPLETED",
    },
  });

  const quote2 = await prisma.quote.create({
    data: {
      quoteRequestId: quoteRequest2.id,
      providerId: provider1.id,
      lineItems: JSON.stringify([
        { description: "Impermeabilização de sofá de canto", price: 120 },
      ]),
      travelCost: 10,
      totalAmount: 130,
      status: "APPROVED",
      approvedAt: new Date("2026-01-20"),
    },
  });

  const quoteRequest3 = await prisma.quoteRequest.create({
    data: {
      customerId: customer.id,
      address: "Rua de Santa Catarina 100, 4000-442 Porto",
      postalCode: "4000-442",
      city: "Porto",
      district: "Porto",
      locationLat: 41.1496,
      locationLng: -8.6110,
      items: JSON.stringify([
        { serviceType: "SOFA_CLEANING", quantity: 1, description: "Limpeza de sofá de 2 lugares" },
      ]),
      status: "COMPLETED",
    },
  });

  const quote3 = await prisma.quote.create({
    data: {
      quoteRequestId: quoteRequest3.id,
      providerId: provider2.id,
      lineItems: JSON.stringify([
        { description: "Limpeza de sofá 2 lugares", price: 60 },
      ]),
      travelCost: 0,
      totalAmount: 60,
      status: "APPROVED",
      approvedAt: new Date("2026-02-10"),
    },
  });

  await prisma.review.create({
    data: {
      providerId: provider1.id,
      customerId: customer.id,
      quoteId: quote2.id,
      rating: 5,
      comment: "Excelente serviço! O sofá ficou como novo. Muito profissionais e pontuais.",
      providerReply: "Obrigado Maria! Foi um prazer ajudá-la. Estamos sempre disponíveis.",
    },
  });

  await prisma.review.create({
    data: {
      providerId: provider2.id,
      customerId: customer.id,
      quoteId: quote3.id,
      rating: 4,
      comment: "Bom trabalho na limpeza do sofá. Recomendo.",
    },
  });

  console.log("Seed completed successfully!");
  console.log("  - 4 users (3 providers + 1 customer)");
  console.log("  - 3 providers with services");
  console.log("  - 3 quote requests");
  console.log("  - 3 quotes");
  console.log("  - 2 reviews");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
