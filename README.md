# Endangered Species Explorer

An interactive web application built with Angular to raise awareness about animals at risk of extinction. Users can browse species by category and conservation status, view detailed profiles, visualize data with charts and maps, and track their engagement through favorites, adoption, following, and learning features.

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- Angular CLI (v17 or higher)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the mock API server:**
   ```bash
   npm run mock-api
   ```
   This will start json-server on `http://localhost:3000`

3. **In a new terminal, start the Angular development server:**
   ```bash
   npm start
   ```
   The app will be available at `http://localhost:5500`

4. **Or run both simultaneously:**
   ```bash
   npm run dev
   ```

### Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

### Running Tests

```bash
npm test
```

## 📁 Project Structure

```
src/
├── app/
│   ├── components/          # Reusable UI components
│   │   ├── navbar/          # Navigation bar with responsive menu
│   │   ├── species-card/   # Species card display component
│   │   ├── filter-panel/   # Search, filter, and sort controls
│   │   ├── status-badge/    # Conservation status badge
│   │   ├── tracking-buttons/# Favorite/Adopt/Follow/Learn buttons
│   │   ├── action-checklist/# Conservation action management
│   │   ├── species-map/     # Interactive Leaflet map (interesting challenge)
│   │   └── chart/           # Chart.js wrapper component
│   ├── pages/              # Page components
│   │   ├── home/           # Landing page with featured species
│   │   ├── explore/        # Browse and search species
│   │   ├── species-detail/ # Detailed species view with map
│   │   ├── dashboard/      # User progress and statistics
│   │   └── favorites/      # Favorited and adopted species
│   ├── services/           # Business logic and state management
│   │   ├── species-api.service.ts    # HTTP client with caching
│   │   └── species-store.service.ts  # State management with signals
│   ├── models/             # TypeScript interfaces and enums
│   │   └── species.model.ts
│   ├── app.component.ts    # Root component
│   └── app.routes.ts       # Route configuration
├── assets/                 # Static assets
├── styles.css              # Global styles
└── main.ts                 # Application bootstrap
```

## 🏗️ Architecture

### Component-Based Architecture

The application uses Angular's standalone components for a modular, reusable architecture:

1. **NavbarComponent** - Responsive navigation with mobile hamburger menu
2. **SpeciesCardComponent** - Displays species information in a card format
3. **FilterPanelComponent** - Search, category filter, status filter, and sorting
4. **StatusBadgeComponent** - Visual indicator for conservation status
5. **TrackingButtonsComponent** - User engagement buttons (Favorite, Adopt, Follow, Learn)
6. **ActionChecklistComponent** - Manage conservation actions with status tracking
7. **SpeciesMapComponent** - Interactive Leaflet map with filtered markers
8. **ChartComponent** - Reusable Chart.js wrapper for data visualization

### Routing

The application has 5 main routes:

- `/home` - Landing page with featured species and statistics
- `/explore` - Browse all species with filtering and pagination
- `/species/:id` - Detailed species view with map, tracking, and actions
- `/dashboard` - User progress dashboard with charts
- `/favorites` - Favorited and adopted species (tabbed view)

### State Management

**Angular Signals** are used for state management (chosen over NgRx for this project's complexity level).

The `SpeciesStoreService` manages:
- Species list (loaded from API)
- Filter state (search, category, status, sort)
- User tracking (favorites, adopted, followed, learned)
- Conservation actions (with status: pending, in_progress, completed)
- Derived statistics for dashboard

**Justification**: Signals provide reactive state management that's built into Angular, reducing dependencies and complexity while maintaining clean separation of concerns. For a project of this scope, signals are more appropriate than NgRx, which would add unnecessary complexity.

### Data Model

```typescript
interface Species {
  id: string;
  name: string;
  scientificName: string;
  category: SpeciesCategory;
  conservationStatus: ConservationStatus;
  population: string;
  habitat: string;
  description: string;
  threats: string[];
  imageUrl: string;
  habitatLocations: HabitatLocation[];
  yearAssessed?: number;
}
```

### API Layer

The `SpeciesApiService` implements:
- **Stale-while-revalidate caching**: Returns cached data immediately while fetching fresh data in the background
- **In-memory cache**: Fast access to recently loaded data
- **localStorage persistence**: Survives page refreshes
- **Error handling**: Falls back to stale cache if API fails

### Interesting Challenge: Interactive Map

The **SpeciesMapComponent** implements an interactive Leaflet map that:
- Displays habitat location markers for species
- Filters markers by conservation status (Critical, Endangered, Vulnerable)
- Clicking a marker opens the species details page
- Reactively updates when filters change
- Uses color-coded markers based on conservation status

This goes beyond simple CRUD by providing:
- Real-time filtering of map markers
- Interactive navigation between map and detail views
- Reactive updates based on state changes
- Visual representation of geographic data

## ✨ Features

### Core Functionality

- ✅ **Browse Species**: View all species with pagination
- ✅ **Search & Filter**: Search by name, filter by category and conservation status
- ✅ **Sort**: Sort by name, status, or category
- ✅ **Species Details**: Detailed view with habitat, threats, and images
- ✅ **Interactive Map**: Leaflet map showing habitat locations with filtering
- ✅ **User Tracking**: Favorite, adopt, follow, and mark species as learned
- ✅ **Conservation Actions**: Create and track conservation actions with status
- ✅ **Dashboard**: Progress indicators and data visualization charts
- ✅ **Responsive Design**: Works on mobile and desktop

### Technical Features

- ✅ **Async Data Loading**: API calls with loading and error states
- ✅ **Caching**: In-memory and localStorage caching with stale-while-revalidate
- ✅ **State Management**: Angular Signals for reactive state
- ✅ **Data Visualization**: Chart.js integration for statistics
- ✅ **Map Integration**: Leaflet with filtered markers
- ✅ **Persistence**: User tracking and actions saved to localStorage
- ✅ **Responsive UI**: Mobile-first design with hamburger menu

## 🧪 Testing

Unit tests are included for:
- `SpeciesStoreService` - State management logic
- `SpeciesCardComponent` - Component rendering and behavior

Run tests with:
```bash
npm test
```

## 📦 Dependencies

### Production Dependencies
- `@angular/core` - Angular framework
- `@angular/router` - Client-side routing
- `@angular/common/http` - HTTP client
- `chart.js` - Data visualization
- `leaflet` - Interactive maps
- `rxjs` - Reactive programming

### Development Dependencies
- `@angular/cli` - Angular command-line tools
- `json-server` - Mock API server
- `concurrently` - Run multiple commands
- `karma` & `jasmine` - Testing framework

## 🎨 Styling

The application uses:
- **CSS Custom Properties** for theming
- **Responsive Grid Layouts** for flexible layouts
- **Mobile-First Design** with breakpoints at 768px
- **Modern UI** with shadows, transitions, and hover effects

## 📝 Features Checklist

### Hard Requirements ✅

- [x] Angular with TypeScript
- [x] Component-based architecture (7+ components)
- [x] Client-side routing (5 routes)
- [x] State management (Angular Signals)
- [x] Responsive design (mobile + desktop)
- [x] Dynamic filtering + sorting + search
- [x] Data visualization (Chart.js)
- [x] Map interaction (Leaflet with filtered markers)
- [x] Async data handling with caching
- [x] Interesting challenge (Interactive map with filtering)
- [x] Unit tests
- [x] Clean code structure

### User Interactions ✅

- [x] Search species by name/scientific name
- [x] Filter by category and conservation status
- [x] Sort by name, status, or category
- [x] Pagination for species list
- [x] Track species (favorite, adopt, follow, learn)
- [x] Create and manage conservation actions
- [x] View interactive map with filtered markers
- [x] Navigate between pages

### Technical Implementation ✅

- [x] API service with HttpClient
- [x] Loading and error states
- [x] Caching (in-memory + localStorage)
- [x] State management with signals
- [x] Reactive UI updates
- [x] Data persistence
- [x] Chart visualization
- [x] Map integration
- [x] Responsive navigation

## 🔧 Tech Choices Justification

1. **Angular Signals over NgRx**: Signals provide built-in reactive state management suitable for this project's complexity without the overhead of NgRx.

2. **json-server**: Simple mock API that requires no backend setup, perfect for development and demonstration.

3. **Leaflet over Google Maps**: Open-source, lightweight, and doesn't require API keys. Perfect for educational projects.

4. **Chart.js**: Popular, well-documented charting library that integrates easily with Angular.

5. **Standalone Components**: Modern Angular approach that reduces boilerplate and improves tree-shaking.

## 📋 Suggested Git Commit Plan

Here's a logical sequence of commits for this project:

1. `feat: initialize Angular project with TypeScript configuration`
2. `feat: add data models and TypeScript interfaces`
3. `feat: implement SpeciesApiService with HTTP client and caching`
4. `feat: create SpeciesStoreService with Angular Signals state management`
5. `feat: add routing configuration with 5 main routes`
6. `feat: create reusable components (navbar, species-card, status-badge)`
7. `feat: implement filter panel component with search and filters`
8. `feat: create tracking buttons and action checklist components`
9. `feat: implement home page with featured species`
10. `feat: build explore page with filtering, sorting, and pagination`
11. `feat: create species detail page with full information display`
12. `feat: implement interactive Leaflet map with filtered markers (interesting challenge)`
13. `feat: add Chart.js integration for dashboard visualization`
14. `feat: build dashboard page with progress indicators and charts`
15. `feat: create favorites page with tabbed view`
16. `feat: add responsive design and mobile navigation`
17. `feat: implement localStorage persistence for user data`
18. `test: add unit tests for store service and components`
19. `docs: add comprehensive README with setup instructions`
20. `chore: set up mock API server with sample data`

## 🐛 Known Issues / Future Enhancements

- Image URLs use placeholder services - replace with actual species images
- Map markers could be enhanced with custom icons
- Could add user authentication for multi-user support
- Could implement real-time updates with WebSockets
- Could add export functionality for user tracking data

## 📄 License

This project is created for educational purposes.

## 👤 Author

Created as a complete Angular project demonstrating modern frontend development practices.

---

**Note**: Make sure to run `npm install` before starting the development server, and ensure the mock API server is running on port 3000 before using the application.


