import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Role } from "@/lib/constants"
import { NextResponse } from "next/server"

export async function requireAuth(allowedRoles: string[]) {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
        return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), session: null }
    }

    if (session.user.role !== Role.SUPER_ADMIN && !allowedRoles.includes(session.user.role)) {
        return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }), session: null }
    }

    return { error: null, session }
}
