# Overview

This is a full-stack carpooling portal application built for TD organization. The application allows employees to offer and book carpooling rides with features like trip scheduling, search functionality, booking management, and role-based dashboards. The system supports three user roles: riders (who book rides), drivers (who offer rides), and admins (who manage the platform).

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript for type safety and better development experience
- **Styling**: Tailwind CSS with a custom design system using TD's brand colors (light green primary, white accent, light grey secondary)
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent, accessible interface components
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript for full-stack type safety
- **Authentication**: OpenID Connect (OIDC) integration with Replit Auth for organizational email-based login
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **API Design**: RESTful endpoints with proper HTTP status codes and JSON responses
- **Middleware**: Custom logging, error handling, and authentication middleware

## Data Storage
- **Database**: PostgreSQL as the primary database
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Connection**: Neon serverless PostgreSQL for cloud database hosting
- **Schema**: Well-defined tables for users, trips, bookings, and sessions with proper relationships
- **Migrations**: Drizzle Kit for database schema migrations and version control

## Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect for organizational email validation
- **Session Storage**: Server-side sessions stored in PostgreSQL with configurable TTL
- **Role-Based Access**: Three distinct user roles (rider, driver, admin) with different permissions
- **Route Protection**: Authentication middleware protecting all API endpoints except auth routes
- **Email Validation**: Restricted to TD.com organizational email addresses

## Key Features Implementation
- **Trip Management**: Create, search, filter, and manage carpooling trips with detailed information
- **Booking System**: Real-time booking with seat availability tracking and status management
- **Smart Search**: Filter trips by date, origin, destination with proximity-based recommendations
- **Role Switching**: Users can switch between rider, driver, and admin views in the same session
- **Real-time Updates**: React Query for automatic data synchronization and optimistic updates
- **Responsive Design**: Mobile-first design approach with Tailwind's responsive utilities

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect support

## Authentication Services  
- **Replit Auth**: OpenID Connect provider for organizational authentication
- **Session Management**: PostgreSQL-backed session storage with connect-pg-simple

## UI/UX Libraries
- **Radix UI**: Headless, accessible UI primitives for components like dialogs, dropdowns, and forms
- **shadcn/ui**: Pre-built component library built on Radix UI with Tailwind styling
- **Lucide React**: Icon library for consistent iconography throughout the application

## Development Tools
- **Vite**: Modern build tool with hot module replacement and optimized bundling
- **TypeScript**: Static type checking across the entire application stack
- **TanStack React Query**: Powerful data fetching and caching solution for React
- **React Hook Form**: Performant form library with built-in validation support
- **Zod**: TypeScript-first schema validation for runtime type checking

## Utility Libraries
- **date-fns**: Modern date utility library for date formatting and manipulation
- **clsx & tailwind-merge**: Utility functions for conditional CSS class handling
- **Wouter**: Minimalist routing library for single-page application navigation