"use client"

import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { LayoutDashboard, GraduationCap, BookOpen, Library, LogOut, UserPlus, Key } from "lucide-react"
import { signOut } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export default function EducationLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()

    const items = [
        {
            title: "Overview",
            url: "/dashboard/education",
            icon: LayoutDashboard,
        },
        {
            title: "Enrollment / Promotion",
            url: "/dashboard/education/enrollment",
            icon: UserPlus,
        },
        {
            title: "Student Records",
            url: "/dashboard/education/records",
            icon: Library,
        },
        {
            title: "Curriculum / Levels",
            url: "/dashboard/education/levels",
            icon: BookOpen,
        },
    ]

    return (
        <SidebarProvider>
            <div className="flex h-screen w-full">
                <Sidebar>
                    <SidebarHeader>
                        <div className="flex items-center gap-2 px-4 py-2">
                            <GraduationCap className="h-6 w-6 text-primary" />
                            <span className="font-bold">Education Dept</span>
                        </div>
                    </SidebarHeader>
                    <SidebarContent>
                        <SidebarGroup>
                            <SidebarGroupLabel>Menu</SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {items.map((item) => (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton asChild isActive={pathname === item.url}>
                                                <Link href={item.url}>
                                                    <item.icon />
                                                    <span>{item.title}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    ))}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    </SidebarContent>
                    <SidebarFooter>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={pathname === "/dashboard/change-password"}>
                                    <Link href="/dashboard/change-password">
                                        <Key className="h-4 w-4" />
                                        <span>Change Password</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton onClick={() => signOut({ callbackUrl: "/login" })}>
                                    <LogOut />
                                    <span>Sign Out</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarFooter>
                </Sidebar>
                <main className="flex-1 overflow-auto bg-gray-50">
                    <div className="p-4 flex items-center gap-4 border-b bg-white">
                        <SidebarTrigger />
                        <h1 className="font-semibold">Academic Administration</h1>
                    </div>
                    {children}
                </main>
            </div>
        </SidebarProvider>
    )
}
