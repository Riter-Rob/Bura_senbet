import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { requireAuth } from "@/lib/api-auth"
import { Role, FinancialType, FinancialStatus } from "@/lib/constants"
import { z } from "zod"

const transactionSchema = z.object({
    memberId: z.string(),
    amount: z.number().positive(),
    type: z.nativeEnum(FinancialType),
    status: z.nativeEnum(FinancialStatus).optional(),
    description: z.string().optional(),
    receiptRef: z.string().optional(),
    verified: z.boolean().optional()
})

// GET/REPORT TRANSACTIONS
export async function GET(req: NextRequest) {
    const { session, error } = await requireAuth([Role.FINANCE, Role.MEMBER])
    if (error) return error

    try {
        const { searchParams } = new URL(req.url)
        const status = searchParams.get("status")

        const where: any = status ? { status } : {}

        // Allow Member to only see their own
        if (session?.user.role === Role.MEMBER) {
            const user = await prisma.user.findUnique({
                where: { id: session.user.id },
                include: { profile: true }
            })
            if (!user?.profile) return NextResponse.json([])
            where.memberId = user.profile.id
        }

        const records = await prisma.financialRecord.findMany({
            where,
            include: {
                member: { select: { firstName: true, lastName: true } },
                recordedBy: { select: { email: true } }
            },
            orderBy: { date: 'desc' },
            take: 100
        })

        return NextResponse.json(records)
    } catch (err) {
        return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
    }
}

// RECORD TRANSACTION
export async function POST(req: NextRequest) {
    const { error, session } = await requireAuth([Role.FINANCE])
    if (error) return error

    try {
        const body = await req.json()
        const validated = transactionSchema.parse(body)

        const record = await prisma.financialRecord.create({
            data: {
                ...validated,
                status: validated.status ?? "PENDING", // Default 
                recordedById: session!.user.id
            }
        })

        return NextResponse.json(record)
    } catch (err) {
        if (err instanceof z.ZodError) {
            return NextResponse.json({ error: "Invalid data", details: err.errors }, { status: 400 })
        }
        return NextResponse.json({ error: "Failed to record transaction" }, { status: 500 })
    }
}
