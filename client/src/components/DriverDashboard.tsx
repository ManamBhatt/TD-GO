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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Car, User, Clock, MapPin, Users } from "lucide-react";
import type { TripWithDriver, Booking } from "@shared/schema";

const tripSchema = z.object({
  origin: z.string().min(1, "Pickup location is required"),
  destination: z.string().min(1, "Destination is required"),
  date: z.string().min(1, "Date is required"),
  departureTime: z.string().min(1, "Departure time is required"),
  availableSeats: z.number().min(1, "At least 1 seat is required").max(8, "Maximum 8 seats allowed"),
  autoApprove: z.boolean().default(false),
  isRecurring: z.boolean().default(false),
  estimatedDuration: z.number().optional(),
  notes: z.string().optional(),
});

type TripForm = z.infer<typeof tripSchema>;

export default function DriverDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<TripForm>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      origin: "",
      destination: "TD Office, Downtown",
      date: "",
      departureTime: "",
      availableSeats: 2,
      autoApprove: false,
      isRecurring: false,
      estimatedDuration: 25,
      notes: "",
    },
  });

  // Fetch driver's trips
  const { data: trips = [], isLoading: tripsLoading } = useQuery({
    queryKey: ["/api/trips/driver", user?.id],
    enabled: !!user,
  });

  // Create trip mutation
  const createTripMutation = useMutation({
    mutationFn: async (tripData: TripForm) => {
      await apiRequest("POST", "/api/trips", tripData);
    },
    onSuccess: () => {
      toast({
        title: "Trip Created",
        description: "Your ride offer has been created successfully.",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/trips/driver", user?.id] });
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
        title: "Creation Failed",
        description: "Failed to create the trip. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Cancel trip mutation
  const cancelTripMutation = useMutation({
    mutationFn: async (tripId: string) => {
      await apiRequest("DELETE", `/api/trips/${tripId}`);
    },
    onSuccess: () => {
      toast({
        title: "Trip Cancelled",
        description: "Your trip has been cancelled successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trips/driver", user?.id] });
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
        description: "Failed to cancel the trip. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Approve/decline booking mutation
  const updateBookingMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: "confirmed" | "declined" }) => {
      await apiRequest("PUT", `/api/bookings/${bookingId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Booking Updated",
        description: "The booking has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trips/driver", user?.id] });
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
        title: "Update Failed",
        description: "Failed to update the booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TripForm) => {
    createTripMutation.mutate(data);
  };

  const handleCancelTrip = (tripId: string) => {
    if (confirm("Are you sure you want to cancel this trip? This will notify all passengers.")) {
      cancelTripMutation.mutate(tripId);
    }
  };

  const handleApproveBooking = (bookingId: string) => {
    updateBookingMutation.mutate({ bookingId, status: "confirmed" });
  };

  const handleDeclineBooking = (bookingId: string) => {
    updateBookingMutation.mutate({ bookingId, status: "declined" });
  };

  const getStatusBadge = (trip: TripWithDriver) => {
    const now = new Date();
    const tripDate = new Date(trip.date);
    
    if (tripDate < now) {
      return <Badge className="bg-gray-100 text-gray-800">Completed</Badge>;
    } else if (tripDate.toDateString() === now.toDateString()) {
      return <Badge className="bg-green-100 text-green-800">Today</Badge>;
    } else {
      return <Badge className="bg-blue-100 text-blue-800">Scheduled</Badge>;
    }
  };

  const getPendingBookings = (trip: TripWithDriver) => {
    return trip.bookings?.filter(booking => booking.status === "pending") || [];
  };

  const getConfirmedBookings = (trip: TripWithDriver) => {
    return trip.bookings?.filter(booking => booking.status === "confirmed") || [];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Create Trip Section */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold text-black mb-6" data-testid="text-offer-ride">
            Offer a Ride
          </h2>
          
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="origin" className="text-black">Pickup Location</Label>
                <Input
                  id="origin"
                  placeholder="Enter pickup address"
                  {...form.register("origin")}
                  className="mt-2"
                  data-testid="input-pickup-location"
                />
                {form.formState.errors.origin && (
                  <p className="text-red-600 text-sm mt-1">{form.formState.errors.origin.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="destination" className="text-black">Destination</Label>
                <Input
                  id="destination"
                  placeholder="TD Office, Downtown"
                  {...form.register("destination")}
                  className="mt-2"
                  data-testid="input-destination"
                />
                {form.formState.errors.destination && (
                  <p className="text-red-600 text-sm mt-1">{form.formState.errors.destination.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="date" className="text-black">Date</Label>
                <Input
                  id="date"
                  type="date"
                  {...form.register("date")}
                  className="mt-2"
                  data-testid="input-trip-date"
                />
                {form.formState.errors.date && (
                  <p className="text-red-600 text-sm mt-1">{form.formState.errors.date.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="departureTime" className="text-black">Departure Time</Label>
                <Input
                  id="departureTime"
                  type="time"
                  {...form.register("departureTime")}
                  className="mt-2"
                  data-testid="input-departure-time"
                />
                {form.formState.errors.departureTime && (
                  <p className="text-red-600 text-sm mt-1">{form.formState.errors.departureTime.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="availableSeats" className="text-black">Available Seats</Label>
                <Select
                  value={form.watch("availableSeats")?.toString()}
                  onValueChange={(value) => form.setValue("availableSeats", parseInt(value))}
                >
                  <SelectTrigger className="mt-2" data-testid="select-available-seats">
                    <SelectValue placeholder="Select seats" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 seat</SelectItem>
                    <SelectItem value="2">2 seats</SelectItem>
                    <SelectItem value="3">3 seats</SelectItem>
                    <SelectItem value="4">4 seats</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.availableSeats && (
                  <p className="text-red-600 text-sm mt-1">{form.formState.errors.availableSeats.message}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="autoApprove"
                  checked={form.watch("autoApprove")}
                  onCheckedChange={(checked) => form.setValue("autoApprove", !!checked)}
                  data-testid="checkbox-auto-approve"
                />
                <Label htmlFor="autoApprove" className="text-sm text-gray-700">
                  Auto-approve bookings
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isRecurring"
                  checked={form.watch("isRecurring")}
                  onCheckedChange={(checked) => form.setValue("isRecurring", !!checked)}
                  data-testid="checkbox-recurring"
                />
                <Label htmlFor="isRecurring" className="text-sm text-gray-700">
                  Recurring weekly ride
                </Label>
              </div>
            </div>
            
            <Button
              type="submit"
              disabled={createTripMutation.isPending}
              className="bg-td-green hover:bg-green-300 text-black font-medium px-8 py-3 rounded-lg transition-colors duration-200"
              data-testid="button-create-ride"
            >
              {createTripMutation.isPending ? "Creating..." : "Create Ride Offer"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Your Rides */}
      <div>
        <h2 className="text-xl font-semibold text-black mb-6" data-testid="text-your-rides">
          Your Rides
        </h2>
        
        {tripsLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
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
              <p className="text-gray-600" data-testid="text-no-trips">
                No rides created yet. Create your first ride offer above!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {(trips as TripWithDriver[]).map((trip) => {
              const pendingBookings = getPendingBookings(trip);
              const confirmedBookings = getConfirmedBookings(trip);
              
              return (
                <Card key={trip.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        {getStatusBadge(trip)}
                        <span className="text-lg font-medium text-black" data-testid={`text-trip-time-${trip.id}`}>
                          {new Date(trip.date).toLocaleDateString()} {trip.departureTime}
                        </span>
                      </div>
                      <span className="text-sm text-gray-600" data-testid={`text-trip-capacity-${trip.id}`}>
                        {confirmedBookings.length}/{trip.totalSeats} seats booked
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-black mb-2">Route Details</h4>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p data-testid={`text-trip-from-${trip.id}`}>
                            <span className="font-medium">From:</span> {trip.origin}
                          </p>
                          <p data-testid={`text-trip-to-${trip.id}`}>
                            <span className="font-medium">To:</span> {trip.destination}
                          </p>
                          <p data-testid={`text-trip-duration-${trip.id}`}>
                            <span className="font-medium">Duration:</span> ~{trip.estimatedDuration || 25} minutes
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-black mb-2">Passengers</h4>
                        {confirmedBookings.length === 0 ? (
                          <p className="text-sm text-gray-600" data-testid={`text-no-passengers-${trip.id}`}>
                            No confirmed passengers yet
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {confirmedBookings.map((booking: any) => (
                              <div key={booking.id} className="flex items-center space-x-2">
                                <User className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-700" data-testid={`text-passenger-${booking.id}`}>
                                  {booking.rider?.firstName && booking.rider?.lastName
                                    ? `${booking.rider.firstName} ${booking.rider.lastName}`
                                    : booking.rider?.email || "Unknown"
                                  }
                                </span>
                                <Badge className="bg-green-100 text-green-800 text-xs">Confirmed</Badge>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Pending Booking Requests */}
                    {pendingBookings.length > 0 && (
                      <div className="mt-6 p-4 bg-td-grey rounded-lg">
                        <h4 className="font-medium text-black mb-3">Pending Requests</h4>
                        <div className="space-y-3">
                          {pendingBookings.map((booking: any) => (
                            <div key={booking.id} className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <User className="w-8 h-8 text-gray-400" />
                                <div>
                                  <p className="font-medium text-black" data-testid={`text-pending-passenger-${booking.id}`}>
                                    {booking.rider?.firstName && booking.rider?.lastName
                                      ? `${booking.rider.firstName} ${booking.rider.lastName}`
                                      : booking.rider?.email || "Unknown"
                                    }
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    {booking.rider?.department || "TD Employee"} • Requested{" "}
                                    {new Date(booking.requestedAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleApproveBooking(booking.id)}
                                  disabled={updateBookingMutation.isPending}
                                  className="bg-td-green hover:bg-green-300 text-black font-medium transition-colors duration-200"
                                  data-testid={`button-approve-${booking.id}`}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDeclineBooking(booking.id)}
                                  disabled={updateBookingMutation.isPending}
                                  className="text-gray-600 hover:text-gray-800"
                                  data-testid={`button-decline-${booking.id}`}
                                >
                                  Decline
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="mt-6 flex justify-end space-x-3">
                      <Button
                        variant="outline"
                        className="text-gray-600 hover:text-gray-800"
                        data-testid={`button-edit-${trip.id}`}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => handleCancelTrip(trip.id)}
                        disabled={cancelTripMutation.isPending}
                        data-testid={`button-cancel-trip-${trip.id}`}
                      >
                        Cancel Trip
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
