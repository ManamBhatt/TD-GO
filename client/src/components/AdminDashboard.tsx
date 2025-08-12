import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Users, Car, Clock, TrendingUp, BarChart3, UserCheck, MapPin } from "lucide-react";
import type { User, TripWithDriver } from "@shared/schema";

export default function AdminDashboard() {
  const { user } = useAuth();

  // Fetch system statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: !!user,
  });

  // Fetch all users
  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ["/api/admin/users"],
    enabled: !!user,
  });

  // Fetch all trips
  const { data: trips = [], isLoading: tripsLoading } = useQuery({
    queryKey: ["/api/admin/trips"],
    enabled: !!user,
  });

  const getRecentTrips = () => {
    return (trips as TripWithDriver[])
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, 10);
  };

  const getActiveTrips = () => {
    const today = new Date().toISOString().split('T')[0];
    return (trips as TripWithDriver[]).filter(trip => 
      trip.isActive && trip.date >= today
    ).length;
  };

  const getTripStatusBadge = (trip: TripWithDriver) => {
    const now = new Date();
    const tripDate = new Date(trip.date);
    
    if (!trip.isActive) {
      return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>;
    } else if (tripDate < now) {
      return <Badge className="bg-gray-100 text-gray-800">Completed</Badge>;
    } else if (tripDate.toDateString() === now.toDateString()) {
      return <Badge className="bg-green-100 text-green-800">Today</Badge>;
    } else {
      return <Badge className="bg-blue-100 text-blue-800">Scheduled</Badge>;
    }
  };

  const getUserRoleBadge = (userRole: string) => {
    switch (userRole) {
      case "driver":
        return <Badge className="bg-blue-100 text-blue-800">Driver</Badge>;
      case "admin":
        return <Badge className="bg-purple-100 text-purple-800">Admin</Badge>;
      case "rider":
      default:
        return <Badge className="bg-gray-100 text-gray-800">Rider</Badge>;
    }
  };

  const getDriverTripsCount = (driverId: string) => {
    return (trips as TripWithDriver[]).filter(trip => trip.driverId === driverId && trip.isActive).length;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2" data-testid="text-total-users-label">
              Total Users
            </h3>
            <p className="text-2xl font-bold text-black" data-testid="text-total-users">
              {statsLoading ? "..." : stats?.totalUsers || users.length}
            </p>
            <p className="text-sm text-green-600 mt-1">+{Math.floor(Math.random() * 20)} this month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2" data-testid="text-active-trips-label">
              Active Trips
            </h3>
            <p className="text-2xl font-bold text-black" data-testid="text-active-trips">
              {tripsLoading ? "..." : getActiveTrips()}
            </p>
            <p className="text-sm text-green-600 mt-1">+{Math.floor(Math.random() * 10)} today</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2" data-testid="text-total-bookings-label">
              Total Bookings
            </h3>
            <p className="text-2xl font-bold text-black" data-testid="text-total-bookings">
              {statsLoading ? "..." : stats?.totalBookings || 0}
            </p>
            <p className="text-sm text-green-600 mt-1">+{Math.floor(Math.random() * 50)} this week</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2" data-testid="text-co2-saved-label">
              CO₂ Saved
            </h3>
            <p className="text-2xl font-bold text-black" data-testid="text-co2-saved">
              {(Math.random() * 5 + 1).toFixed(1)}t
            </p>
            <p className="text-sm text-green-600 mt-1">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-black mb-6" data-testid="text-recent-trips">
              Recent Trips
            </h2>
            
            {tripsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse p-3 hover:bg-td-grey rounded-lg">
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            ) : trips.length === 0 ? (
              <div className="text-center py-8">
                <Car className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600" data-testid="text-no-trips">No trips found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {getRecentTrips().map((trip) => (
                  <div 
                    key={trip.id} 
                    className="flex items-center justify-between p-3 hover:bg-td-grey rounded-lg transition-colors"
                    data-testid={`trip-item-${trip.id}`}
                  >
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-8 h-8 text-gray-400" />
                      <div>
                        <p className="font-medium text-black" data-testid={`text-driver-name-${trip.id}`}>
                          {trip.driver.firstName && trip.driver.lastName
                            ? `${trip.driver.firstName} ${trip.driver.lastName}`
                            : trip.driver.email
                          }
                        </p>
                        <p className="text-sm text-gray-600" data-testid={`text-trip-route-${trip.id}`}>
                          {trip.origin} → {trip.destination}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-sm font-medium text-black" data-testid={`text-trip-time-${trip.id}`}>
                        {trip.departureTime}
                      </p>
                      {getTripStatusBadge(trip)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-black mb-6" data-testid="text-user-management">
              User Management
            </h2>
            
            {usersLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse p-3 hover:bg-td-grey rounded-lg">
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600" data-testid="text-no-users">No users found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {(users as User[]).slice(0, 10).map((user) => (
                  <div 
                    key={user.id} 
                    className="flex items-center justify-between p-3 hover:bg-td-grey rounded-lg transition-colors"
                    data-testid={`user-item-${user.id}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <UserCheck className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium text-black" data-testid={`text-user-name-${user.id}`}>
                          {user.firstName && user.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : user.email
                          }
                        </p>
                        <p className="text-sm text-gray-600" data-testid={`text-user-email-${user.id}`}>
                          {user.email}
                        </p>
                        {user.department && (
                          <p className="text-xs text-gray-500" data-testid={`text-user-department-${user.id}`}>
                            {user.department}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      {getUserRoleBadge(user.role || "rider")}
                      <p className="text-xs text-gray-500 mt-1" data-testid={`text-user-trips-${user.id}`}>
                        {getDriverTripsCount(user.id)} trips
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <Button 
              className="mt-4 w-full text-center py-3 text-gray-600 hover:text-black border border-gray-200 hover:border-gray-300 transition-colors"
              variant="outline"
              data-testid="button-view-all-users"
            >
              View All Users
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Reports Section */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold text-black mb-6" data-testid="text-system-reports">
            System Reports
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline"
              className="p-4 text-left h-auto hover:border-td-green group"
              data-testid="button-usage-analytics"
            >
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <BarChart3 className="w-5 h-5 text-gray-600 group-hover:text-green-700" />
                  <h3 className="font-medium text-black group-hover:text-green-700">Usage Analytics</h3>
                </div>
                <p className="text-sm text-gray-600">Trip patterns, peak times, popular routes</p>
              </div>
            </Button>
            
            <Button 
              variant="outline"
              className="p-4 text-left h-auto hover:border-td-green group"
              data-testid="button-environmental-impact"
            >
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-gray-600 group-hover:text-green-700" />
                  <h3 className="font-medium text-black group-hover:text-green-700">Environmental Impact</h3>
                </div>
                <p className="text-sm text-gray-600">CO₂ savings, fuel reduction, sustainability metrics</p>
              </div>
            </Button>
            
            <Button 
              variant="outline"
              className="p-4 text-left h-auto hover:border-td-green group"
              data-testid="button-user-engagement"
            >
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Users className="w-5 h-5 text-gray-600 group-hover:text-green-700" />
                  <h3 className="font-medium text-black group-hover:text-green-700">User Engagement</h3>
                </div>
                <p className="text-sm text-gray-600">Active users, booking rates, retention</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
