# Fluentia – Full-Stack Language Learning Platform

![React](https://img.shields.io/badge/React-19-blue)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![Express](https://img.shields.io/badge/Express-Framework-black)
![MySQL](https://img.shields.io/badge/MySQL-Database-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-UI-38BDF8)

## Overview

Fluentia is a full-stack language learning platform designed to help learners improve their language skills through structured courses, interactive exercises, progress tracking, and AI-assisted learning.

The platform combines language learning tools with social features and a dedicated administration interface.

## Features

- Multi-language learning programs
- Structured language levels
- Vocabulary, grammar, listening, speaking and reading activities
- Interactive exercises
- AI-powered language tutor
- Learning progress tracking
- User authentication
- Secure user access links
- Social posts and comments
- Stories and reactions
- Friends and messaging
- Notifications
- Dedicated administration dashboard
- Two-factor authentication for administration

## Supported Learning Programs

- English
- French
- Spanish
- Chinese

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Styling | Tailwind CSS |
| Backend | Node.js |
| API | Express.js |
| Database | MySQL / MariaDB |
| AI | Google Gemini |
| Authentication | JWT |
| Real-time features | Socket.IO |
| Version control | Git |
| Repository hosting | GitHub |

## Project Structure

```text
mon-projet-fullstack/
├── client/
│   └── src/
├── server/
│   ├── config/
│   ├── routes/
│   ├── utils/
│   ├── scripts/
│   └── server.js
├── .gitignore
└── README.md
```

## Installation

### Prerequisites

- Node.js
- npm
- MySQL or MariaDB
- Git

### Clone the repository

```bash
git clone https://github.com/Fenosoaravo/mon-projet-fullstack.git
cd mon-projet-fullstack
```

### Install frontend dependencies

```bash
cd client
npm install
```

### Install backend dependencies

```bash
cd ../server
npm install
```

## Environment Configuration

Configure your local environment variables before starting the application.

Environment variables may include:

- Database connection settings
- JWT configuration
- Secure link encryption secrets
- Admin authentication encryption key
- AI API credentials
- Frontend URL

Never publish your actual environment files or credentials.

## Database

Fluentia uses MySQL or MariaDB for storing application data.

Configure the database connection using the appropriate backend environment variables.

## Running the Application

Check the available npm scripts in the frontend and backend package.json files.

Run the frontend and backend using their configured development scripts.

## Security

- Environment variables for sensitive configuration
- JWT-based authentication
- Encrypted secure links
- Two-factor authentication for administration
- Git ignore rules for sensitive files
- Protected administrative access

## Development

This project is under active development.

Future improvements may include production deployment, additional learning content, improved accessibility, performance optimizations and further security enhancements.

## Author

Developed as a full-stack web development project.

## Project Vision

**Languages connect.**