import React, { useState } from "react";
import { useListServices, useUpdateService, useDeleteService } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, MoreVertical, Edit, Trash, Lock } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";

export default function Services() {
  const { data: services, isLoading } = useListServices();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();

  const handleToggleShow = (id: number, current: boolean) => {
    updateService.mutate({ id, data: { showOnBookingPage: !current } });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this service?")) {
      deleteService.mutate({ id });
    }
  };

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Services</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage what you offer to clients.</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Service
        </Button>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 p-4 rounded-lg flex items-center justify-between border border-blue-100 dark:border-blue-800">
        <div>
          <p className="font-medium">Free Plan Usage</p>
          <p className="text-sm opacity-90">{services?.length || 0} of 3 services used</p>
        </div>
        <div className="w-64 h-2 bg-blue-200 dark:bg-blue-950 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 rounded-full transition-all duration-500" 
            style={{ width: `${Math.min(((services?.length || 0) / 3) * 100, 100)}%` }}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services?.map((service, i) => {
            const gradients = [
              "from-pink-500 to-rose-500",
              "from-blue-500 to-cyan-500",
              "from-orange-500 to-amber-500"
            ];
            const gradient = gradients[i % gradients.length];
            
            return (
              <Card key={service.id} className="overflow-hidden border-gray-200 dark:border-zinc-800 shadow-sm flex flex-col group">
                <div className={`h-32 bg-gradient-to-br ${gradient} relative`}>
                  <Badge className="absolute top-3 left-3 bg-white/20 text-white hover:bg-white/30 border-none shadow-none">
                    {service.durationMinutes} min
                  </Badge>
                </div>
                <CardContent className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900 dark:text-white leading-tight">{service.name}</h3>
                      <p className="text-gray-900 dark:text-gray-300 font-medium mt-1">KES {service.price.toLocaleString()}</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="-mr-2 -mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreVertical className="h-4 w-4 text-gray-500" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => handleDelete(service.id)}>
                          <Trash className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="mt-auto pt-4 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={service.showOnBookingPage} 
                        onCheckedChange={() => handleToggleShow(service.id, service.showOnBookingPage)} 
                        id={`show-${service.id}`} 
                      />
                      <label htmlFor={`show-${service.id}`} className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                        Show on page
                      </label>
                    </div>
                    <Badge variant={service.status === 'active' ? 'default' : 'secondary'} 
                           className={service.status === 'active' ? 'bg-blue-100 text-blue-700 hover:bg-blue-100 dark:bg-blue-900 dark:text-blue-300' : ''}>
                      {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="mt-8 bg-gradient-to-r from-gray-900 to-gray-800 dark:from-zinc-900 dark:to-zinc-800 rounded-xl p-6 flex items-center justify-between text-white shadow-md">
        <div>
          <h3 className="text-lg font-bold flex items-center">
            <Lock className="w-5 h-5 mr-2 text-amber-400" />
            Unlock Unlimited Services
          </h3>
          <p className="text-gray-300 mt-1 max-w-lg">Upgrade to the Pro plan to add unlimited services, team members, and accept online payments.</p>
        </div>
        <Button className="bg-white text-gray-900 hover:bg-gray-100 border-none font-semibold">
          Upgrade Now
        </Button>
      </div>
    </div>
  );
}
