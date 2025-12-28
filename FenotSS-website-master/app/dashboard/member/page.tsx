import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, CreditCard, Bell, GraduationCap, ChevronRight } from "lucide-react"
import Link from "next/link"

import { EthiopianDateDisplay } from "@/components/dashboard/ethiopian-date-display"
import { ChangePasswordCard } from "@/components/dashboard/change-password-card"

export const dynamic = 'force-dynamic'

export default async function MemberDashboard() {
    const session = await getServerSession(authOptions)
    if (!session) return null

    const userProfile = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: { profile: true }
    })

    const notifications = await prisma.notification.findMany({
        orderBy: { createdAt: 'desc' },
        take: 3
    })

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-3xl font-bold tracking-tight">Welcome, {userProfile?.profile?.firstName} </h2>
                    <p className="text-muted-foreground">Stay updated with your Sunday School progress.</p>
                </div>
                <EthiopianDateDisplay />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Department</CardTitle>
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-bold">{userProfile?.profile?.department || 'Member'}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Next Service</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-bold">Sunday 9:00 AM</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Recent Notifications */}
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="h-5 w-5 text-primary" />
                                Notifications
                            </CardTitle>
                            <Link href="/dashboard/member/resources" className="text-xs text-blue-600 hover:underline flex items-center">
                                View Alt <ChevronRight className="h-3 w-3" />
                            </Link>
                        </div>
                        <CardDescription>Latest updates and announcements.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {notifications.length === 0 ? (
                            <p className="text-sm text-muted-foreground italic">No new notifications.</p>
                        ) : (
                            notifications.map((n: any) => (
                                <div key={n.id} className="border-l-4 border-primary pl-4 py-1">
                                    <p className="text-sm font-medium">{n.title}</p>
                                    <p className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleDateString()}</p>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Links</CardTitle>
                        <CardDescription>Fast access to your records.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                        <Link href="/dashboard/member/attendance" className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-slate-50 transition-colors gap-2">
                            <Calendar className="h-6 w-6 text-orange-500" />
                            <span className="text-sm font-medium">Attendance</span>
                        </Link>
                        <Link href="/dashboard/member/finance" className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-slate-50 transition-colors gap-2">
                            <CreditCard className="h-6 w-6 text-green-500" />
                            <span className="text-sm font-medium">Finance</span>
                        </Link>
                    </CardContent>
                </Card>
            </div>

            <div className="max-w-md">
                <ChangePasswordCard />
            </div>
        </div>
    )
}
