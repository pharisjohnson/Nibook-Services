import { Link, useLocation } from "wouter";
import { LayoutDashboard, Scissors, Calendar, Clock, Users, Settings, PlusSquare, Play } from "lucide-react";
import { useGetWorkspace } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/services", icon: Scissors, label: "Services" },
  { href: "/bookings", icon: Calendar, label: "Bookings" },
  { href: "/availability", icon: Clock, label: "Availability" },
  { href: "/team", icon: Users, label: "Team" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: workspace, isLoading } = useGetWorkspace();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-zinc-950 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-gray-200 dark:border-zinc-800 flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-gray-100 dark:border-zinc-800">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center mr-3">
            <span className="text-white font-bold text-lg leading-none">N</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">Nibook</span>
        </div>

        <div className="px-6 py-4 border-b border-gray-100 dark:border-zinc-800">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          ) : (
            <>
              <h2 className="font-semibold text-gray-900 dark:text-white truncate" title={workspace?.businessName}>
                {workspace?.businessName || "My Business"}
              </h2>
              <p className="text-xs text-gray-500 dark:text-zinc-400">Admin Portal</p>
            </>
          )}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  <item.icon className={`w-5 h-5 mr-3 ${isActive ? "text-white" : "text-gray-400 dark:text-zinc-500"}`} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-zinc-800">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-zinc-900 p-4 rounded-xl border border-blue-200 dark:border-blue-900 mb-4">
            <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1">Free Plan</p>
            <p className="text-xs text-blue-700 dark:text-blue-400 mb-3">Upgrade to accept online payments.</p>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded transition-colors">
              Upgrade to Pro
            </button>
          </div>
          
          <div className="flex items-center">
            {isLoading ? (
              <Skeleton className="w-8 h-8 rounded-full" />
            ) : (
              <Avatar className="w-9 h-9">
                <AvatarImage src={workspace?.ownerAvatar} />
                <AvatarFallback className="bg-blue-100 text-blue-700 font-semibold">
                  {workspace?.ownerName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="ml-3 truncate">
              {isLoading ? (
                <>
                  <Skeleton className="h-3 w-20 mb-1" />
                  <Skeleton className="h-3 w-24" />
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {workspace?.ownerName || "User"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-zinc-400 truncate">
                    {workspace?.ownerEmail || "user@example.com"}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
