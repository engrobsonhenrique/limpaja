import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Helper to convert Prisma Decimal fields to numbers for JSON serialization
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeDecimal(obj: any): any {
  if (obj === null || obj === undefined) return obj
  if (typeof obj === 'object' && 'toNumber' in obj) {
    return obj.toNumber()
  }
  if (Array.isArray(obj)) {
    return obj.map(serializeDecimal)
  }
  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(obj)) {
      result[key] = serializeDecimal(value)
    }
    return result
  }
  return obj
}

export default prisma
