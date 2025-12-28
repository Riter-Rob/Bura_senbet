import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Role } from "@/lib/constants"

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== Role.SUPER_ADMIN) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    try {
        const logs = await prisma.auditLog.findMany({
            orderBy: { createdAt: 'desc' },
            take: 100,
            include: {
                user: {
                    select: { email: true, role: true, profile: { select: { firstName: true, lastName: true } } }
                }
            }
        })
        return NextResponse.json(logs)
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 })
    }
}
