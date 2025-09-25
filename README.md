# ConstructFlow - Construction Management App

This is a full-stack construction project management application built with a React frontend and a Manifest backend.

## Features

- **User Authentication**: Secure login for different user roles (Manager, Foreman, Worker).
- **Project Management**: Create and manage construction projects.
- **Task Tracking**: Assign and update tasks within projects.
- **Daily Logs**: Record daily progress with notes and photo uploads.
- **Role-Based Access**: Permissions are enforced by the Manifest backend, ensuring users only see and modify data they're authorized for.
- **Admin Panel**: A built-in admin interface at `/admin` for easy data management.

## Backend (Manifest)

The backend is defined in `manifest.yml` and includes the following entities:
- **User**: `authenticable` entity with roles.
- **Project**: Represents a construction project, managed by a User.
- **Task**: A task within a project, assigned to a User.
- **DailyLog**: A daily report with photos, authored by a User.

Access policies are defined to control CRUD permissions based on user roles and ownership.

## Frontend (React)

The frontend is a single-page application built with React and Vite, styled with Tailwind CSS.

- `src/App.jsx`: Main component, handles auth state and routing between the landing and dashboard pages.
- `src/screens/LandingPage.jsx`: The public-facing marketing page.
- `src/screens/DashboardPage.jsx`: The main application interface after login.
- **Manifest SDK**: All communication with the backend is handled via `@mnfst/sdk`.

## Getting Started

### Prerequisites

- Node.js and npm
- A Manifest account and the Manifest CLI

### Setup

1.  **Clone the repository.**
2.  **Install frontend dependencies:**
    ```bash
    npm install
    ```
3.  **Deploy the Manifest backend:**
    From the project root, run:
    ```bash
    mnfst deploy
    ```
4.  **Configure the frontend:**
    The Manifest deployment will provide you with an `APP_ID`. Create a `.env.local` file in the root of the project and add your App ID:
    ```
    VITE_APP_ID=your-app-id-here
    ```
5.  **Run the frontend development server:**
    ```bash
    npm run dev
    ```

The application will be available at `http://localhost:5173`.

## Default Credentials

- **Admin Panel**: `/admin`
  - Email: `admin@manifest.build`
  - Password: `admin`

- **Demo User (Manager)**:
  - Email: `manager@example.com`
  - Password: `password`

Create more users (Foremen, Workers) via the Admin Panel to test different roles.