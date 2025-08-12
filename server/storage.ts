import {
  users,
  trips,
  bookings,
  type User,
  type UpsertUser,
  type Trip,
  type InsertTrip,
  type Booking,
  type InsertBooking,
  type TripWithDriver,
  type BookingWithTrip,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Trip operations
  createTrip(trip: InsertTrip): Promise<Trip>;
  getTripById(id: string): Promise<TripWithDriver | undefined>;
  getTripsWithFilters(filters: {
    date?: string;
    origin?: string;
    destination?: string;
  }): Promise<TripWithDriver[]>;
  getDriverTrips(driverId: string): Promise<TripWithDriver[]>;
  updateTrip(id: string, updates: Partial<InsertTrip>): Promise<Trip | undefined>;
  deleteTrip(id: string): Promise<boolean>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBookingById(id: string): Promise<BookingWithTrip | undefined>;
  getRiderBookings(riderId: string): Promise<BookingWithTrip[]>;
  getTripBookings(tripId: string): Promise<(Booking & { rider: User })[]>;
  updateBookingStatus(
    id: string, 
    status: "confirmed" | "cancelled" | "declined"
  ): Promise<Booking | undefined>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  getAllTrips(): Promise<TripWithDriver[]>;
  getSystemStats(): Promise<{
    totalUsers: number;
    activeTrips: number;
    totalBookings: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Trip operations
  async createTrip(trip: InsertTrip): Promise<Trip> {
    const [newTrip] = await db
      .insert(trips)
      .values({
        ...trip,
        totalSeats: trip.availableSeats,
      })
      .returning();
    return newTrip;
  }

  async getTripById(id: string): Promise<TripWithDriver | undefined> {
    const result = await db
      .select()
      .from(trips)
      .leftJoin(users, eq(trips.driverId, users.id))
      .leftJoin(bookings, eq(trips.id, bookings.tripId))
      .where(eq(trips.id, id));

    if (!result.length) return undefined;

    const trip = result[0].trips;
    const driver = result[0].users!;
    const tripBookings = result
      .filter(r => r.bookings)
      .map(r => r.bookings!);

    return {
      ...trip,
      driver,
      bookings: tripBookings as any,
    };
  }

  async getTripsWithFilters(filters: {
    date?: string;
    origin?: string;
    destination?: string;
  }): Promise<TripWithDriver[]> {
    let query = db
      .select()
      .from(trips)
      .leftJoin(users, eq(trips.driverId, users.id))
      .leftJoin(bookings, eq(trips.id, bookings.tripId))
      .where(eq(trips.isActive, true));

    if (filters.date) {
      query = query.where(gte(trips.date, filters.date));
    }

    const result = await query.orderBy(asc(trips.date), asc(trips.departureTime));

    // Group by trip
    const tripMap = new Map();
    for (const row of result) {
      const tripId = row.trips.id;
      if (!tripMap.has(tripId)) {
        tripMap.set(tripId, {
          ...row.trips,
          driver: row.users!,
          bookings: [],
        });
      }
      if (row.bookings) {
        tripMap.get(tripId).bookings.push(row.bookings);
      }
    }

    return Array.from(tripMap.values());
  }

  async getDriverTrips(driverId: string): Promise<TripWithDriver[]> {
    const result = await db
      .select()
      .from(trips)
      .leftJoin(users, eq(trips.driverId, users.id))
      .leftJoin(bookings, eq(trips.id, bookings.tripId))
      .where(and(eq(trips.driverId, driverId), eq(trips.isActive, true)))
      .orderBy(desc(trips.date));

    // Group by trip
    const tripMap = new Map();
    for (const row of result) {
      const tripId = row.trips.id;
      if (!tripMap.has(tripId)) {
        tripMap.set(tripId, {
          ...row.trips,
          driver: row.users!,
          bookings: [],
        });
      }
      if (row.bookings) {
        tripMap.get(tripId).bookings.push(row.bookings);
      }
    }

    return Array.from(tripMap.values());
  }

  async updateTrip(id: string, updates: Partial<InsertTrip>): Promise<Trip | undefined> {
    const [trip] = await db
      .update(trips)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(trips.id, id))
      .returning();
    return trip;
  }

  async deleteTrip(id: string): Promise<boolean> {
    const [trip] = await db
      .update(trips)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(trips.id, id))
      .returning();
    return !!trip;
  }

  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db
      .insert(bookings)
      .values(booking)
      .returning();
    return newBooking;
  }

  async getBookingById(id: string): Promise<BookingWithTrip | undefined> {
    const [result] = await db
      .select()
      .from(bookings)
      .leftJoin(trips, eq(bookings.tripId, trips.id))
      .leftJoin(users, eq(trips.driverId, users.id))
      .where(eq(bookings.id, id));

    if (!result) return undefined;

    return {
      ...result.bookings,
      trip: {
        ...result.trips!,
        driver: result.users!,
      },
    };
  }

  async getRiderBookings(riderId: string): Promise<BookingWithTrip[]> {
    const result = await db
      .select()
      .from(bookings)
      .leftJoin(trips, eq(bookings.tripId, trips.id))
      .leftJoin(users, eq(trips.driverId, users.id))
      .where(eq(bookings.riderId, riderId))
      .orderBy(desc(bookings.requestedAt));

    return result.map(row => ({
      ...row.bookings,
      trip: {
        ...row.trips!,
        driver: row.users!,
      },
    }));
  }

  async getTripBookings(tripId: string): Promise<(Booking & { rider: User })[]> {
    const result = await db
      .select()
      .from(bookings)
      .leftJoin(users, eq(bookings.riderId, users.id))
      .where(eq(bookings.tripId, tripId));

    return result.map(row => ({
      ...row.bookings,
      rider: row.users!,
    }));
  }

  async updateBookingStatus(
    id: string, 
    status: "confirmed" | "cancelled" | "declined"
  ): Promise<Booking | undefined> {
    const [booking] = await db
      .update(bookings)
      .set({ 
        status, 
        respondedAt: status !== "pending" ? new Date() : undefined,
        cancelledAt: status === "cancelled" ? new Date() : undefined,
      })
      .where(eq(bookings.id, id))
      .returning();
    return booking;
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.isActive, true));
  }

  async getAllTrips(): Promise<TripWithDriver[]> {
    const result = await db
      .select()
      .from(trips)
      .leftJoin(users, eq(trips.driverId, users.id))
      .leftJoin(bookings, eq(trips.id, bookings.tripId))
      .orderBy(desc(trips.createdAt));

    // Group by trip
    const tripMap = new Map();
    for (const row of result) {
      const tripId = row.trips.id;
      if (!tripMap.has(tripId)) {
        tripMap.set(tripId, {
          ...row.trips,
          driver: row.users!,
          bookings: [],
        });
      }
      if (row.bookings) {
        tripMap.get(tripId).bookings.push(row.bookings);
      }
    }

    return Array.from(tripMap.values());
  }

  async getSystemStats(): Promise<{
    totalUsers: number;
    activeTrips: number;
    totalBookings: number;
  }> {
    const [totalUsers] = await db
      .select({ count: sql`count(*)` })
      .from(users)
      .where(eq(users.isActive, true));

    const [activeTrips] = await db
      .select({ count: sql`count(*)` })
      .from(trips)
      .where(and(eq(trips.isActive, true), gte(trips.date, new Date().toISOString().split('T')[0])));

    const [totalBookings] = await db
      .select({ count: sql`count(*)` })
      .from(bookings);

    return {
      totalUsers: Number(totalUsers.count),
      activeTrips: Number(activeTrips.count),
      totalBookings: Number(totalBookings.count),
    };
  }
}

export const storage = new DatabaseStorage();
