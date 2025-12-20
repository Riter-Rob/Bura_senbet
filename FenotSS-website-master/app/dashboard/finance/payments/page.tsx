"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Check, Search } from "lucide-react"

interface Member {
    id: string
    email: string
    profile: {
        id: string
        firstName: string
        lastName: string
    }
}

export default function PaymentEntryPage() {
    const [members, setMembers] = useState<Member[]>([])
    const [selectedMember, setSelectedMember] = useState<string>("")
    const [amount, setAmount] = useState("200")
    const [description, setDescription] = useState("")
    const [loading, setLoading] = useState(false)

    const [receiptRef, setReceiptRef] = useState("")

    useEffect(() => {
        fetch("/api/users")
            .then(res => res.json())
            .then((data: any[]) => {
                setMembers(data.filter(u => u.role === 'MEMBER'))
            })
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedMember) return alert("Select a member")

        setLoading(true)
        try {
            const member = members.find(m => m.id === selectedMember)
            if (!member || !member.profile?.id) throw new Error("Invalid member")

            const res = await fetch("/api/finance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    memberId: member.profile.id,
                    amount: parseFloat(amount),
                    type: "MONTHLY_CONTRIBUTION",
                    status: "PAID",
                    description: description || `Monthly Contribution`,
                    receiptRef: receiptRef,
                    verified: true // Finance officer entry implies verification
                })
            })

            if (res.ok) {
                alert("Payment recorded!")
                setDescription("")
                setReceiptRef("")
            } else {
                alert("Failed to record payment")
            }
        } catch (error) {
            console.error(error)
            alert("Error submitting")
        } finally {
            setLoading(false)
        }
    }

    // Simple filter for search
    const [searchTerm, setSearchTerm] = useState("")
    const filteredMembers = members.filter(m =>
        (m.profile?.firstName + " " + m.profile?.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.email.includes(searchTerm)
    )

    return (
        <div className="p-8 max-w-2xl mx-auto space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Record Payment</h2>

            <Card>
                <CardHeader>
                    <CardTitle>Manual Transaction Entry</CardTitle>
                    <CardDescription>Enter payment details and receipt reference.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label>Find Member</Label>
                            <div className="relative">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by name or email..."
                                    className="pl-8"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                            {searchTerm && (
                                <div className="border rounded-md mt-2 max-h-40 overflow-y-auto bg-slate-50">
                                    {filteredMembers.map(m => (
                                        <div
                                            key={m.id}
                                            className={`p-2 cursor-pointer hover:bg-slate-200 flex justify-between items-center ${selectedMember === m.id ? "bg-slate-200 font-medium" : ""}`}
                                            onClick={() => {
                                                setSelectedMember(m.id)
                                                setSearchTerm(m.profile.firstName + " " + m.profile.lastName)
                                            }}
                                        >
                                            <span>{m.profile.firstName} {m.profile.lastName}</span>
                                            {selectedMember === m.id && <Check className="h-4 w-4" />}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Amount (ETB)</Label>
                                <Input
                                    type="number"
                                    value={amount}
                                    onChange={e => setAmount(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Receipt Ref / No.</Label>
                                <Input
                                    placeholder="e.g. RCP-001"
                                    value={receiptRef}
                                    onChange={e => setReceiptRef(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Description / Month</Label>
                            <Input
                                placeholder="e.g. September 2024"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                            />
                        </div>

                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? "Processing..." : "Verify & Record Payment"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
