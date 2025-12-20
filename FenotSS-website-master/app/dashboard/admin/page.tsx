import prisma from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, DollarSign, CalendarCheck } from "lucide-react"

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
    const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30))
    const recentAttendance = await prisma.attendance.groupBy({
        by: ['memberId'],
        where: {
            date: { gte: thirtyDaysAgo },
            status: 'PRESENT'
        }
    })
    const activeMembers = recentAttendance.length


    return (
        <div className="p-8 space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>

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
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Activity logs will be implemented here.</p>
                    </CardContent>
                </Card>

                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>System Health</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full bg-green-500" />
                            <span className="text-sm font-medium">Database Connected</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
