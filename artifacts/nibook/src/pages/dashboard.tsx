import React from "react";
import { useGetDashboardStats, useGetUpcomingBookings, useGetWorkspace } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, BarChart2, MessageCircle, UserPlus, ArrowRight, Eye, X, Calendar } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: upcomingBookings, isLoading: bookingsLoading } = useGetUpcomingBookings({ limit: 5 });
  const { data: workspace, isLoading: workspaceLoading } = useGetWorkspace();

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          {workspaceLoading ? (
            <Skeleton className="h-8 w-64 mb-2" />
          ) : (
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Good morning, {workspace?.ownerName?.split(' ')[0] || 'User'}!
            </h2>
          )}
          <p className="text-gray-500 dark:text-gray-400">Here's what's happening with your business today.</p>
        </div>
        <div className="flex space-x-2">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Booking
          </Button>
        </div>
      </div>

      {statsLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <span className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full font-medium">
                +{stats?.revenueChangePercent || 0}%
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">KES {(stats?.totalRevenue || 0).toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bookings This Month</CardTitle>
              <span className="text-xs text-blue-600 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-full font-medium">
                +{stats?.bookingsChangeCount || 0} new
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.bookingsThisMonth || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.completionRate || 0}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Service</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold truncate" title={stats?.topServiceName}>{stats?.topServiceName || 'N/A'}</div>
              <p className="text-xs text-muted-foreground mt-1">{stats?.topServiceBookings || 0} bookings</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="col-span-4 lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming Bookings</CardTitle>
              <CardDescription>Your next 5 appointments.</CardDescription>
            </div>
            <Button variant="outline" size="sm" className="text-blue-600">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {bookingsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : upcomingBookings?.length ? (
              <div className="space-y-4">
                {upcomingBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-blue-100 text-blue-700">
                          {booking.clientName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium leading-none text-gray-900 dark:text-white">{booking.clientName}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          {booking.serviceName} • {new Date(booking.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} at {booking.time}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:border-amber-800">
                        {booking.status}
                      </Badge>
                      <Button variant="ghost" size="icon" title="View Details">
                        <Eye className="h-4 w-4 text-gray-500" />
                      </Button>
                      <Button variant="ghost" size="icon" title="Cancel Booking">
                        <X className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="bg-gray-100 dark:bg-zinc-800 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Calendar className="h-6 w-6 text-gray-400" />
                </div>
                <p className="text-gray-500 dark:text-gray-400">No upcoming bookings.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your business</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start h-12">
              <Plus className="mr-3 h-5 w-5 text-blue-600" />
              Add New Service
            </Button>
            <Button variant="outline" className="w-full justify-start h-12">
              <BarChart2 className="mr-3 h-5 w-5 text-green-600" />
              View Analytics
            </Button>
            <Button variant="outline" className="w-full justify-start h-12">
              <MessageCircle className="mr-3 h-5 w-5 text-emerald-500" />
              WhatsApp Setup
            </Button>
            <Button variant="outline" className="w-full justify-start h-12">
              <UserPlus className="mr-3 h-5 w-5 text-purple-500" />
              Invite Team
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
