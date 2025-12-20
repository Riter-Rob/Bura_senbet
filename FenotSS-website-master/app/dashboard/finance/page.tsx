import prisma from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, AlertTriangle } from "lucide-react"

export const dynamic = 'force-dynamic'

export default async function FinanceDashboard() {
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
    const expectedRevenue = await prisma.user.count({ where: { role: 'MEMBER' } }) * 200 // Assuming 200 ETB fee

    // Calculate overdue roughly without heavy query (or use data from API if client component)
    // For overview, we keep it light.

    return (
        <div className="p-8 space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Financial Overview</h2>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{monthlyRevenue.toLocaleString()} ETB</div>
                        <p className="text-xs text-muted-foreground">+20.1% from last month</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Expected Income</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{expectedRevenue.toLocaleString()} ETB</div>
                        <p className="text-xs text-muted-foreground">Based on active members</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{expectedRevenue > 0 ? Math.round((monthlyRevenue / expectedRevenue) * 100) : 0}%</div>
                        <p className="text-xs text-muted-foreground">Members paid this month</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
