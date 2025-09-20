# Overview

This is a React-based mobile web application for a stock checking and product availability system. The app allows users to search for products across multiple store locations, view real-time inventory status, submit stock reports, and find nearby stores on a map interface. It's designed as a community-driven platform where users can help each other find products by sharing stock information.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built with React 18 and TypeScript, using a modern component-based architecture with functional components and hooks. The UI framework is Shadcn/UI with Radix UI primitives and Tailwind CSS for styling. State management is handled through React Query (TanStack Query) for server state and React's built-in useState/useContext for local state.

The routing system uses Wouter for lightweight client-side navigation with a bottom navigation pattern typical of mobile apps. The app follows a mobile-first design approach with five main sections: Search/Home, Map, Favorites, Reports, and Profile.

## Backend Architecture
The server is an Express.js application with TypeScript, serving both the API endpoints and static assets in production. The architecture uses a simple storage abstraction pattern (IStorage interface) with an in-memory implementation for development, designed to be easily swapped for persistent storage later.

API endpoints are organized around core entities: products, stores, inventory, and stock reports. The server includes middleware for request logging and error handling, plus development-specific Vite integration for hot module replacement.

## Data Storage Solutions
The application is configured to use PostgreSQL with Drizzle ORM for type-safe database operations. The database schema defines four main tables: stores (with geolocation data), products (with categories and pricing), store_inventory (linking products to stores with quantities), and stock_reports (user-generated stock updates).

Currently uses in-memory storage with mock data for development, but includes full database configuration and migrations setup. The schema supports geospatial queries for finding nearby stores and includes fields for user-generated content like stock reports and upvoting.

## Authentication and Authorization
No authentication system is currently implemented - the app operates with a "guest user" model. Profile functionality exists but is mostly placeholder, suggesting authentication will be added later. The storage interface includes fields for tracking report authors but doesn't enforce user sessions.

## External Dependencies
- **Database**: Neon (PostgreSQL) via @neondatabase/serverless
- **UI Components**: Radix UI primitives with Shadcn/UI styling system
- **Maps**: No map service integration yet (placeholder UI only)
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tools**: Vite for development and building, ESBuild for production server bundling
- **Development**: Replit-specific plugins for error overlays and development tooling

The app is structured for easy deployment on Replit with specific Vite plugins and configuration. All external API integrations (like real map services or push notifications) are currently mocked with placeholder implementations.