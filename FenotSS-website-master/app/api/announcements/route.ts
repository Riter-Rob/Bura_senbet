import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Role } from "@/lib/constants"

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    try {
        const announcements = await prisma.announcement.findMany({
            where: {
                isActive: true,
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gt: new Date() } }
                ]
            },
            orderBy: { createdAt: 'desc' },
            include: { author: { select: { profile: { select: { firstName: true, lastName: true } } } } }
        })
        return NextResponse.json(announcements)
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch announcements" }, { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== Role.SUPER_ADMIN) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    try {
        const body = await req.json()
        const announcement = await prisma.announcement.create({
            data: {
                title: body.title,
                content: body.content,
                expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
                authorId: session.user.id
            }
        })
        return NextResponse.json(announcement)
    } catch (error) {
        return NextResponse.json({ error: "Failed to create announcement" }, { status: 500 })
    }
}
