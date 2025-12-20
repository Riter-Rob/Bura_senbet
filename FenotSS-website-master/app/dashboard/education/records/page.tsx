"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default function RecordsPage() {
    const [search, setSearch] = useState("")
    const [records, setRecords] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    // Since API doesn't support searching by name directly (it filters by Year), 
    // we might need to fetch all records or generic search.
    // Given the constraints, I'll fetch ALL records for searching (not efficient but functional for demo)
    // Or just fetch year by year?
    // Better: Filter by Year=All (empty year) returns all in 'asc' order.

    // Actually the API: `const records = await prisma.academicRecord.findMany(...)` if year is undefined.
    // So GET /api/education returns ALL records.

    const fetchRecords = () => {
        setLoading(true)
        fetch("/api/education")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setRecords(data)
                } else {
                    console.error("Failed to load records:", data)
                    setRecords([])
                }
                setLoading(false)
            })
    }

    const filtered = records.filter(r =>
        (r.member.firstName + " " + r.member.lastName).toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold tracking-tight">Student Records</h2>
                <Button onClick={fetchRecords} variant="outline" size="sm">Reload All Records</Button>
            </div>

            <div className="relative max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search by student name..."
                    className="pl-8"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value)
                        if (records.length === 0) fetchRecords()
                    }}
                />
            </div>

            <div className="border rounded-lg bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Academic Level</TableHead>
                            <TableHead>Student</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Remarks</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.length === 0 ? (
                            <TableRow><TableCell colSpan={4} className="text-center py-8">
                                {records.length === 0 ? "Search to load records." : "No matching records found."}
                            </TableCell></TableRow>
                        ) : (
                            filtered.map(r => (
                                <TableRow key={r.id}>
                                    <TableCell className="font-bold">Year {r.year}</TableCell>
                                    <TableCell>{r.member.firstName} {r.member.lastName}</TableCell>
                                    <TableCell>{r.status}</TableCell>
                                    <TableCell>{r.remarks}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
