# Library & Book Rental Management System

A full-stack Library and Book Rental Management System developed using the MERN stack. The application allows users to browse books, search and filter available books, manage shopping carts, rent books, and view their orders. It also provides an administrative interface for managing the library.

## Technologies Used

### Frontend
- React.js (Vite), React Router, Axios
- JavaScript, HTML5, CSS3

### Backend
- Node.js, Express.js
- MongoDB with Mongoose
- GridFS and Multer (book cover images stored in MongoDB)
- JWT and bcrypt (authentication)
- Nodemailer (email notifications)

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman

## Main Features

### User Features
- User registration and login.
- Browse available books.
- Search books by title, author, and other details.
- Filter books by category.
- View individual book details.
- Add books to the shopping cart.
- Manage cart items.
- Complete the checkout process.
- View order history.
- Receive rental confirmation emails.

### Admin Features
- Admin login.
- View and manage library information.

## Project Structure

The project is organized into two main folders:

```text
Library-Book-Rental/
│
├── client/                 # React frontend
│
├── server/                 # Node.js and Express backend
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── utils/
│   │   ├── data/
│   │   └── seed.js
│   │
│   ├── .env
│   └── package.json
│
└── README.md
```

*Note: The structure above describes the main project organization. Actual subfolders may vary according to the repository.*

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project folder:

```bash
cd Library-Book-Rental-Management-System
```

### 2. Backend Setup

Navigate to the server folder:

```bash
cd server
```

Install the dependencies:

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file inside the `server` directory.

Configure the following environment variables:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_email_address
SMTP_PASS=your_email_app_password

MAIL_FROM=your_email_address
```

**Important:**
- Replace the MongoDB connection string with your own database connection string.
- Configure SMTP details to enable email notifications.
- Use an email app password where required by your email provider.
- Ensure the MongoDB environment variable matches the name used in `server/src/config/db.js`.

### 4. Database Seeding

The project includes a seed script that inserts 24 sample books with generated SVG cover images stored in MongoDB GridFS.

Run the seed command from the `server` directory:

```bash
npm run seed
```

### 5. Start the Backend

From the `server` directory:

```bash
npm run dev
```

### 6. Frontend Setup

Open another terminal and navigate to the client folder:

```bash
cd client
```

Install frontend dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal to access the application.

## Email Configuration

The application uses Nodemailer to send email notifications.

To enable email functionality, configure the SMTP environment variables in the backend `.env` file:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `MAIL_FROM`

The SMTP configuration must be provided by the email service provider. The application will require valid SMTP credentials to send emails.

