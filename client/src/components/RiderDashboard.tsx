import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Clock, MapPin, User, Car } from "lucide-react";
import type { TripWithDriver, BookingWithTrip } from "@shared/schema";

const searchSchema = z.object({
  origin: z.string().optional(),
  destination: z.string().optional(),
  date: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;

export default function RiderDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchFilters, setSearchFilters] = useState<SearchForm>({});

  const form = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      origin: "",
      destination: "TD Office, Downtown",
      date: "",
    },
  });

  // Fetch available trips
  const { data: trips = [], isLoading: tripsLoading } = useQuery({
    queryKey: ["/api/trips", searchFilters],
    enabled: !!user,
  });

  // Fetch user bookings
  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ["/api/bookings/rider", user?.id],
    enabled: !!user,
  });

  // Create booking mutation
  const createBookingMutation = useMutation({
    mutationFn: async (tripId: string) => {
      await apiRequest("POST", "/api/bookings", { tripId });
    },
    onSuccess: () => {
      toast({
        title: "Booking Successful",
        description: "Your ride request has been submitted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trips"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/rider", user?.id] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Booking Failed",
        description: "Failed to book the ride. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Cancel booking mutation
  const cancelBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      await apiRequest("PUT", `/api/bookings/${bookingId}/status`, { status: "cancelled" });
    },
    onSuccess: () => {
      toast({
        title: "Booking Cancelled",
        description: "Your booking has been cancelled successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/rider", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/trips"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Cancellation Failed",
        description: "Failed to cancel the booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSearch = (data: SearchForm) => {
    setSearchFilters(data);
    queryClient.invalidateQueries({ queryKey: ["/api/trips"] });
  };

  const handleBookRide = (tripId: string) => {
    createBookingMutation.mutate(tripId);
  };

  const handleCancelBooking = (bookingId: string) => {
    cancelBookingMutation.mutate(bookingId);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-800">Confirmed</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>;
      case "declined":
        return <Badge className="bg-gray-100 text-gray-800">Declined</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Section */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold text-black mb-6" data-testid="text-search-title">
            Find Your Ride
          </h2>
          
          <form onSubmit={form.handleSubmit(onSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="origin" className="text-black">From</Label>
                <Input
                  id="origin"
                  placeholder="Enter pickup location"
                  {...form.register("origin")}
                  className="mt-2"
                  data-testid="input-origin"
                />
              </div>
              
              <div>
                <Label htmlFor="destination" className="text-black">To</Label>
                <Input
                  id="destination"
                  placeholder="TD Office, Downtown"
                  {...form.register("destination")}
                  className="mt-2"
                  data-testid="input-destination"
                />
              </div>
              
              <div>
                <Label htmlFor="date" className="text-black">Date</Label>
                <Input
                  id="date"
                  type="date"
                  {...form.register("date")}
                  className="mt-2"
                  data-testid="input-date"
                />
              </div>
              
              <div className="flex items-end">
                <Button
                  type="submit"
                  className="w-full bg-td-green hover:bg-green-300 text-black font-medium transition-colors duration-200"
                  data-testid="button-search-rides"
                >
                  Search Rides
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Available Rides */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-black mb-6" data-testid="text-available-rides">
          Available Rides
        </h2>
        
        {tripsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : trips.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Car className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600" data-testid="text-no-rides">
                No rides available. Try adjusting your search criteria.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {(trips as TripWithDriver[]).map((trip) => (
              <Card key={trip.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-black" data-testid={`text-driver-${trip.id}`}>
                          {trip.driver.firstName && trip.driver.lastName
                            ? `${trip.driver.firstName} ${trip.driver.lastName}`
                            : trip.driver.email
                          }
                        </h3>
                        <p className="text-sm text-gray-600" data-testid={`text-department-${trip.id}`}>
                          {trip.driver.department || "TD Employee"}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-medium text-black" data-testid={`text-time-${trip.id}`}>
                        {trip.departureTime}
                      </p>
                      <p className="text-sm text-gray-600" data-testid={`text-seats-${trip.id}`}>
                        {trip.availableSeats} seats left
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center space-x-6 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4" />
                      <span data-testid={`text-origin-${trip.id}`}>{trip.origin}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span data-testid={`text-duration-${trip.id}`}>
                        {trip.estimatedDuration ? `${trip.estimatedDuration} min` : "~25 min"}
                      </span>
                    </div>
                    {trip.autoApprove && (
                      <Badge className="bg-green-100 text-green-800" data-testid={`badge-auto-approve-${trip.id}`}>
                        Auto-approve
                      </Badge>
                    )}
                  </div>
                  
                  <div className="mt-4 flex justify-end">
                    <Button
                      onClick={() => handleBookRide(trip.id)}
                      disabled={createBookingMutation.isPending || trip.availableSeats === 0}
                      className="bg-td-green hover:bg-green-300 text-black font-medium transition-colors duration-200"
                      data-testid={`button-book-${trip.id}`}
                    >
                      {trip.autoApprove ? "Book Ride" : "Request Ride"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Your Bookings */}
      <div>
        <h2 className="text-xl font-semibold text-black mb-6" data-testid="text-your-bookings">
          Your Bookings
        </h2>
        
        {bookingsLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Car className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600" data-testid="text-no-bookings">
                No bookings yet. Book your first ride above!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {(bookings as BookingWithTrip[]).map((booking) => (
              <Card key={booking.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    {getStatusBadge(booking.status)}
                    <span className="text-sm text-gray-600" data-testid={`text-booking-date-${booking.id}`}>
                      {new Date(booking.trip.date).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium text-black" data-testid={`text-booking-title-${booking.id}`}>
                        {booking.trip.origin} → {booking.trip.destination}
                      </p>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <p data-testid={`text-booking-driver-${booking.id}`}>
                        <span className="font-medium">Driver:</span>{" "}
                        {booking.trip.driver.firstName && booking.trip.driver.lastName
                          ? `${booking.trip.driver.firstName} ${booking.trip.driver.lastName}`
                          : booking.trip.driver.email
                        }
                      </p>
                      <p data-testid={`text-booking-pickup-${booking.id}`}>
                        <span className="font-medium">Pickup:</span> {booking.trip.departureTime} at {booking.trip.origin}
                      </p>
                      <p data-testid={`text-booking-status-${booking.id}`}>
                        <span className="font-medium">Status:</span>{" "}
                        {booking.status === "pending" ? "Awaiting driver approval" : booking.status}
                      </p>
                    </div>
                  </div>
                  
                  {(booking.status === "confirmed" || booking.status === "pending") && (
                    <Button
                      variant="destructive"
                      className="mt-4 w-full"
                      onClick={() => handleCancelBooking(booking.id)}
                      disabled={cancelBookingMutation.isPending}
                      data-testid={`button-cancel-${booking.id}`}
                    >
                      Cancel {booking.status === "pending" ? "Request" : "Booking"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
