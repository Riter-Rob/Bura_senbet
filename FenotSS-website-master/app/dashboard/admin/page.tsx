import prisma from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, DollarSign, CalendarCheck } from "lucide-react"
import { Overview } from "@/components/dashboard/overview"
import { EthiopianDateDisplay } from "@/components/dashboard/ethiopian-date-display"
import { AnnouncementManager } from "@/components/dashboard/admin/announcement-manager"
import { ChangePasswordCard } from "@/components/dashboard/change-password-card"

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
    // Fetch real data
    const totalMembers = await prisma.user.count({
        where: { role: 'MEMBER' }
    })

    // Calculate this month's revenue
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const revenueResult = await prisma.financialRecord.aggregate({
        _sum: { amount: true },
        where: {
            type: 'MONTHLY_CONTRIBUTION',
            date: { gte: startOfMonth },
            status: 'PAID'
        }
    })

    const monthlyRevenue = revenueResult._sum.amount ? Number(revenueResult._sum.amount) : 0

    // Count active members (present in last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const recentAttendance = await prisma.attendance.groupBy({
        by: ['memberId'],
        where: {
            date: { gte: thirtyDaysAgo },
            status: 'PRESENT'
        }
    })
    const activeMembers = recentAttendance.length

    // Fetch attendance data for the last 6 months for the chart
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
    sixMonthsAgo.setDate(1)
    sixMonthsAgo.setHours(0, 0, 0, 0)

    const attendanceData = await prisma.attendance.findMany({
        where: {
            date: { gte: sixMonthsAgo },
            status: 'PRESENT'
        },
        select: {
            date: true
        }
    })

    const monthlyData = Array.from({ length: 6 }).map((_, i) => {
        const d = new Date()
        d.setMonth(d.getMonth() - (5 - i))
        const monthName = d.toLocaleString('default', { month: 'short' })
        const count = attendanceData.filter(a =>
            a.date.getMonth() === d.getMonth() &&
            a.date.getFullYear() === d.getFullYear()
        ).length
        return { name: monthName, total: count }
    })


    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
                <EthiopianDateDisplay />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalMembers}</div>
                        <p className="text-xs text-muted-foreground">Registered users with Member role</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{monthlyRevenue.toLocaleString()} ETB</div>
                        <p className="text-xs text-muted-foreground">Collected since start of month</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Members</CardTitle>
                        <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeMembers}</div>
                        <p className="text-xs text-muted-foreground">Attended service in last 30 days</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Attendance Trends</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <Overview data={monthlyData} />
                    </CardContent>
                </Card>

                <div className="col-span-3 space-y-6">
                    <AnnouncementManager />

                    <Card>
                        <CardHeader>
                            <CardTitle>System Health</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-green-500" />
                                <span className="text-sm font-medium">Database Connected</span>
                            </div>
                            <div className="mt-4 space-y-2">
                                <p className="text-xs text-muted-foreground">All systems operational.</p>
                                <p className="text-xs text-muted-foreground">Version: 1.0.0-patched</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="max-w-md">
                <ChangePasswordCard />
            </div>
        </div>
    )
}

