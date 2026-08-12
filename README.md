# FoodHub — Doable AI Internship Project

## Overview

**FoodHub** is a food-ordering web application developed as part of my internship work to explore and evaluate the capabilities of the **Doable AI development platform**.

The main objective of this project was **not simply to build a food-delivery application**, but to use a real application as a practical test case for Doable AI, integrate external APIs/services, identify platform limitations, troubleshoot issues, and document the development experience.

The project evolved through multiple iterations involving API integration, MCP (Model Context Protocol), authentication, Supabase, restaurant data, menu items, cart, checkout, and order flow.

---

## Internship Objective

The primary objectives of this project were:

* Explore the Doable AI development environment.
* Build a functional application using the platform.
* Integrate an external food/restaurant API.
* Test API connectivity and reliability.
* Explore MCP server integration.
* Identify issues encountered during API and MCP integration.
* Implement workarounds when platform limitations affected development.
* Integrate Supabase for persistent application data.
* Test and debug the generated application.
* Document the technical challenges and solutions.

---

## Application Features

FoodHub provides a complete food-ordering workflow including:

* User authentication
* Restaurant listing
* Restaurant details
* Menu categories
* Menu items
* Search functionality
* Add to cart
* Cart persistence
* Quantity management
* Checkout
* Delivery address
* Order placement
* Order confirmation
* Favorites
* Restaurant reservation flow
* Supabase-backed data

---

## Technology Stack

### Frontend

* React
* TypeScript
* Vite
* React Router
* Tailwind CSS
* Lucide Icons

### Backend / Database

* Supabase
* PostgreSQL
* Supabase Authentication
* Row Level Security (RLS)

### AI / Integration

* Doable AI
* Model Context Protocol (MCP)
* External restaurant/food API experimentation
* MCP server integration

### Development Tools

* Git
* GitHub
* VS Code
* Browser Developer Tools

---

# Architecture

```text
                    ┌─────────────────────┐
                    │     FoodHub UI      │
                    │   React + TypeScript│
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
        Authentication      Services          Cart
              │                │                │
              ▼                ▼                ▼
          Supabase         Supabase         Supabase
        Auth + Profiles    PostgreSQL       cart_items
                               │
              ┌────────────────┼────────────────┐
              │                                 │
              ▼                                 ▼
        restaurants                         menu_items
```

MCP/API experimentation was also performed as part of evaluating the Doable AI platform and its integration capabilities.

---

# Supabase Integration

Initially, parts of the application used local JSON/mock data.

During the project, the application was progressively migrated to Supabase so that important application data could be persisted and retrieved from a real database.

## Migrated Modules

### 1. Authentication

User authentication was integrated with Supabase Authentication.

### 2. Profiles

User profile information was connected to Supabase.

### 3. Restaurants

Restaurant information was migrated from local mock data to the Supabase `restaurants` table.

The application retrieves restaurant information through service functions instead of directly depending on the JSON dataset.

### 4. Menu Items

Menu items were migrated to the Supabase `menu_items` table.

The database was populated with realistic menu data across the available restaurants.

### 5. Cart

A `cart_items` table was created to persist user cart information.

The cart supports:

* Adding items
* Removing items
* Increasing quantity
* Decreasing quantity
* Persistent cart state
* Clearing the cart after checkout

Row Level Security was enabled so that users can access only their own cart data.

---

# Database Structure

## `restaurants`

Stores restaurant information such as:

* Restaurant ID
* Name
* Description
* Cuisine
* Image URL
* Restaurant metadata

## `menu_items`

Stores restaurant menu information such as:

* Menu item ID
* Restaurant ID
* Name
* Description
* Price
* Category
* Vegetarian status
* Preparation time
* Image URL

## `cart_items`

Stores the user's cart:

* ID
* User ID
* Menu Item ID
* Quantity
* Created timestamp

The cart table uses relationships with the authenticated user and menu items.

---

# API Integration Experience

One of the important parts of the internship was experimenting with external food APIs.

The initial requirement was to integrate a **Swiggy-related API** and verify whether the API could be connected successfully.

The API integration was successfully explored during the initial stage. However, during subsequent attempts, authentication/token-related limitations were encountered.

The issue was related to **limited token access and token expiration/refresh behaviour** in the development environment.

The observed behaviour included errors such as:

```text
401 Unauthorized
JWT has expired
```

Because automatic authentication refresh/discovery was not consistently available in the environment, continuing to depend completely on the external API was unreliable.

---

# MCP Integration

Another important part of the project was exploring **Model Context Protocol (MCP)**.

An MCP server was configured for FoodHub and exposed tools such as:

* `get_addresses`
* `search_restaurants`
* `get_food_cart`
* `get_food_orders`

The MCP server was connected to the Doable AI environment using HTTP streaming transport.

This helped explore how an AI development platform can interact with application-specific tools and data.

---

# MCP/API Challenges

During the integration process, several practical issues were identified.

### API Token Expiration

Some API/MCP requests failed because the authentication token expired.

Example:

```text
401 invalid_token
JWT has expired
```

### Automatic Discovery Limitation

One important observation was that the Doable AI environment did not always automatically rediscover or refresh the integration after the initial connection.

This required reconnecting/testing the integration manually.

### External API Reliability

Because the external API authentication could not be relied upon continuously, the project required an alternative approach for the restaurant and menu data.

---

# Workaround

Instead of allowing the application to fail whenever the external API was unavailable, restaurant and menu data were manually populated into Supabase.

This provided a stable backend for the FoodHub application while still allowing the API/MCP integration experience and limitations to be evaluated separately.

This approach also allowed the application to demonstrate a complete end-to-end workflow without depending entirely on an unstable external API.

---

# Important Debugging Work

During development, several issues were identified and resolved.

## Restaurant Details Issue

After migrating restaurant data from JSON to Supabase, the restaurant details page initially returned:

```text
Restaurant not found
```

The data-fetching and routing logic was investigated and corrected.

---

## Menu Migration

Menu items were migrated from:

```text
src/data/menu-items.json
```

to Supabase.

The application was updated to retrieve menu items using the restaurant ID.

The local menu dataset was subsequently removed so Supabase became the source of truth.

---

## Cart Price Conversion Bug

A significant issue was discovered with decimal prices.

For example:

```text
₹27.99
```

was incorrectly converted into:

```text
₹2,799
```

The problem occurred because the decimal point was removed before parsing:

```text
₹27.99 → 2799
```

The price conversion logic was corrected to preserve decimal values using `parseFloat()` and a decimal-preserving pattern.

After the fix:

```text
₹27.99 → 27.99
```

This was corrected across the relevant Cart and Checkout calculations.

---

# Search Functionality

The home page search functionality was also connected to the restaurant listing page.

The workflow is:

```text
Home Search
     ↓
Find Food
     ↓
/restaurants?q=searchQuery
     ↓
Restaurant Listing
     ↓
Filter by restaurant name / cuisine
```

This allows users to search for restaurants or cuisines directly from the home page.

---

# Security

Supabase Row Level Security was enabled for user-specific data.

For example, cart access is restricted so that authenticated users can access only their own cart records.

This prevents one user's cart data from being exposed to another user.

---

# Testing and Validation

The project was repeatedly checked during development using:

* TypeScript compilation
* Application builds
* Supabase database verification
* API/MCP connection testing
* Manual browser testing
* Functional flow testing

The main application flow was tested:

```text
Login
  ↓
Home
  ↓
Restaurants
  ↓
Restaurant Details
  ↓
Menu
  ↓
Add to Cart
  ↓
Cart
  ↓
Checkout
  ↓
Place Order
  ↓
Order Confirmation
```

---

# Key Learning Outcomes

Through this project, I gained practical experience in:

### React Development

* Component-based development
* State management
* Routing
* Forms
* API/service integration

### TypeScript

* Interfaces and types
* Nullable state handling
* Type checking
* Debugging compilation errors

### Supabase

* PostgreSQL tables
* Authentication
* Relationships
* Row Level Security
* Database-backed application development

### API Integration

* Connecting external APIs
* Authentication handling
* Token expiration
* API failure analysis
* Developing fallback strategies

### MCP

* MCP server concepts
* Tool-based AI integration
* HTTP streaming transport
* Connecting application functionality to AI tools

### Debugging

The project provided practical experience in debugging issues involving:

* Authentication
* API connectivity
* Database queries
* React rendering
* TypeScript errors
* Data migration
* Price parsing
* Runtime behaviour

---

# Challenges Faced

The major challenges encountered during the project were:

1. External API authentication and token expiration.
2. MCP connection and rediscovery limitations.
3. Migrating mock data to Supabase without breaking existing UI.
4. Maintaining existing application behaviour during database migration.
5. Handling nullable restaurant data after introducing asynchronous database fetching.
6. Debugging cart price conversion issues.
7. Maintaining a consistent user experience while changing the backend data source.

---

# Final Outcome

The final FoodHub application provides a functional food-ordering experience backed by Supabase.

The project also served as a practical evaluation of the Doable AI development environment, particularly its:

* API integration capabilities
* MCP integration
* Authentication behaviour
* Development workflow
* Database integration
* Debugging experience

Rather than treating API failures as blockers, the project demonstrated how to identify the underlying limitation and implement a reliable alternative using Supabase.

---

# Conclusion

The FoodHub project was a valuable hands-on internship exercise that combined application development with platform evaluation.

The most important outcome was not only the final application, but also the experience of integrating external services, identifying limitations, debugging unexpected behaviour, and adapting the architecture accordingly.

The project helped me understand the practical challenges involved in building and integrating modern web applications with APIs, authentication systems, databases, and AI/MCP-based tools.

---

## Repository

**GitHub Repository:**
`[ADD YOUR GITHUB REPOSITORY LINK HERE]`

## Project Demonstration

**Demo Video:**
`[ADD YOUR DEMO VIDEO LINK HERE]`

---

## Author

**Syed Ashique**
B.Tech – Artificial Intelligence and Data Science
Internship Project — FoodHub / Doable AI
