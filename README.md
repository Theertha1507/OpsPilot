# OpsPilot – Incident Management Platform

A MERN-stack incident management application that helps teams report, track, assign, and resolve incidents through a centralized dashboard.

## Overview

OpsPilot is designed to simplify incident management by providing a structured platform where engineers can create and manage incidents, track their progress, collaborate through comments, and monitor activity.

The application includes role-based access control for **Admins** and **Engineers**, ensuring that users can access functionality according to their roles.

## Features

- **Authentication:** Secure registration and login using JWT authentication and HTTP-only cookies.
- **Role-Based Access Control:** Separate permissions for Admin and Engineer roles.
- **Incident Management:** Create, view, update, and track incidents.
- **Severity Classification:** Categorize incidents as Low, Medium, High, or Critical.
- **Status Tracking:** Monitor incidents through Open, In Progress, Resolved, and Closed states.
- **Incident Comments:** Add comments to incidents for collaboration and updates.
- **Engineer Assignment:** Admins can assign incidents to engineers.
- **Activity Logging:** Maintain a record of important incident-related actions.
- **Dashboard:** View incident statistics and status and severity breakdowns.
- **Soft Deletion:** Preserve incident records through soft deletion.
- **Input Validation:** Validate incoming requests and handle errors centrally.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| State Management | React Context API |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only Cookies |
| Validation | express-validator |

## Application Architecture

```text
OpsPilot/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seeds/
│   ├── app.js
│   └── server.js
│
├── docs/
│   └── AI-usage.md
│
├── .gitignore
└── README.md
```

## User Roles

| Role | Permissions |
|---|---|
| Admin | View and manage incidents, assign engineers, and perform administrative actions. |
| Engineer | Create incidents, view incidents, update permitted incidents, change status where authorized, and add comments. |

## Incident Lifecycle

Incidents follow a defined status workflow:

```text
Open
  │
  ├── In Progress
  │      │
  │      ├── Resolved
  │      │
  │      └── Closed
  │
  └── Closed
```

**Severity levels:** Low · Medium · High · Critical

## Getting Started

Follow these steps to run OpsPilot locally.

### Prerequisites

- Node.js and npm
- MongoDB database (local MongoDB or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Theertha1507/OpsPilot.git
cd OpsPilot
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Set Up the Frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

### 4. Access the Application

Open `http://localhost:5173` in your browser.

## API Overview

The backend exposes RESTful APIs under:

`/api/v1`

| Module | Endpoint | Description |
|---|---|---|
| Authentication | `/auth` | Registration, login, logout, current user |
| Incidents | `/incidents` | Create, retrieve, update, and manage incidents |
| Users | `/users` | User-related operations and engineer listing |
| Dashboard | `/dashboard/stats` | Incident statistics |
| Activity Logs | `/activityLogs` | Retrieve incident activity records |

## Security

- Passwords are hashed using bcryptjs.
- JWT authentication is maintained through HTTP-only cookies.
- Role-based middleware protects restricted operations.
- Request validation helps prevent invalid input.
- Environment variables are excluded from version control.
- Sensitive operations are restricted according to user roles.

## Documentation

For details about AI tools and development assistance used during the project, refer to:

[`docs/AI-usage.md`](docs/AI-usage.md)

## Future Improvements

- Real-time incident updates and notifications.
- Advanced filtering and search.
- Incident analytics and reporting.
- Automated testing and expanded test coverage.
- Deployment with production monitoring.

## Author

**Theertha P Nair**

B.Tech – Computer Science and Engineering

[GitHub Profile](https://github.com/Theertha1507)

---

*OpsPilot – Making incident management more organized, transparent, and efficient.*
