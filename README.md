# ElectroMart, MERN E-commerce Website

A team academic project built for the BCA minor project at Vivekanand College for Advanced Computer and Information Science, Surat.

- Team: Manav Jariwala, Kevin Patel, Rehan Shaikh
- Guide: Prof. Ankita Patel
- Rehan Shaikh's contribution: testing, working through the customer and admin flows, running the test cases and logging the defects found.

# ElectroMart - MERN Stack E-Commerce Website

An e-commerce website for electronics built on the MERN stack. Customers can browse products, manage a cart and place orders; admins get a separate dashboard with product, order, customer and report pages.

## Tech Stack

- MongoDB + Mongoose
- Express.js (REST API, JWT auth)
- React (Vite) frontend
- Node.js

## Project Structure

- `backend/` - Express API, models, routes, controllers
- `frontend/` - React (Vite) app

## Deploy on Vercel

See `README-VERCEL.md`. The Vercel build runs the API as a serverless function
(`api/index.js`) and stores product images in MongoDB, because Vercel has no
writable disk.

## How to Run

1. Install Node.js and MongoDB.
2. Backend:
   - `cd backend && npm install`
   - Copy `.env.example` to `.env` and fill in your own values (`MONGO_URI`, `JWT_SECRET`, admin credentials). The real `.env` is intentionally not committed.
   - Optional seed data: `node seedProducts.js` and `node seedAdmin.js`
   - `npm start` (API runs on the port in `.env`, default 5000)
3. Frontend:
   - `cd frontend && npm install`
   - `npm run dev`
