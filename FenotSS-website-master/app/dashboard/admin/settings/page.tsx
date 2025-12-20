"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useState } from "react"

export default function SettingsPage() {
    const [loading, setLoading] = useState(false)

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        // Mock save
        setTimeout(() => {
            setLoading(false)
            alert("Settings saved successfully!")
        }, 1000)
    }

    return (
        <div className="p-8 space-y-8 max-w-2xl">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">System Settings</h2>
                <p className="text-muted-foreground">Configure global organization settings.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Organization Details</CardTitle>
                    <CardDescription>
                        These details will appear on reports and the public website.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="orgName">Organization Name</Label>
                            <Input id="orgName" defaultValue="Fnote Selam Sunday School" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="logoUrl">Logo URL</Label>
                            <Input id="logoUrl" defaultValue="/images/church-logo.png" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="serviceDay">Service Day</Label>
                                <Input id="serviceDay" defaultValue="Sunday" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="serviceTime">Start Time</Label>
                                <Input id="serviceTime" type="time" defaultValue="09:00" />
                            </div>
                        </div>

                        <div className="pt-4">
                            <Button type="submit" disabled={loading}>
                                {loading ? "Saving..." : "Save Changes"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
