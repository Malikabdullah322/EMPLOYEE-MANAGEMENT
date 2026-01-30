# Vercel Deployment Guide for Employee Management System

This guide outlines the steps to deploy your full-stack application (Node.js/Express Backend + React/Vite Frontend) to Vercel.

## Prerequisites

1.  **GitHub Repository**: Ensure your latest code is pushed to GitHub.
2.  **Vercel Account**: [Sign up for Vercel](https://vercel.com/signup).
3.  **Neon Database**: Your PostgreSQL database on Neon should be running (you have this setup).

---

## Part 1: Deploying the Backend

We will deploy the backend first because the frontend needs the backend's URL.

1.  **Log in to Vercel** and go to your **Dashboard**.
2.  Click **"Add New..."** -> **"Project"**.
3.  **Import** your GitHub repository (`Employee-Management-System`).
4.  **Configure Project**:
    *   **Project Name**: e.g., `ems-backend`
    *   **Root Directory**: Click "Edit" and select `backend`. **This is crucial.**
    *   **Framework Preset**: Leave as "Other" (Vercel detects `package.json`).
    *   **Environment Variables**: Expand this section and add the following keys from your local `backend/.env` file:
        *   `DATABASE_URL`: (Your Neon connection string)
        *   `JWT_SECRET`: (Your secret key)
        *   `DB_User`, `DB_PASSWORD`, `DB_NAME`, `DB_HOST`, `DB_PORT`: (Add these if you want, but `DATABASE_URL` usually suffices if your code prioritizes it. *We verified your `db.js` uses `DATABASE_URL` if present, so just that is enough.*)
        *   `PORT`: (Vercel sets this automatically, you don't need to add it).
5.  Click **"Deploy"**.
6.  **Wait for deployment**. Once finished, you will get a domain like `https://ems-backend-xyz.vercel.app`. **Copy this URL.**

---

## Part 2: Deploying the Frontend

Now we deploy the React frontend and connect it to the deployed backend.

1.  Go back to your **Vercel Dashboard**.
2.  Click **"Add New..."** -> **"Project"**.
3.  **Import** the **SAME** GitHub repository again.
4.  **Configure Project**:
    *   **Project Name**: e.g., `ems-frontend`
    *   **Root Directory**: Click "Edit" and select `frontend`.
    *   **Framework Preset**: Vercel should automatically detect **Vite**. If not, select it.
    *   **Environment Variables**:
        *   **Key**: `VITE_API_URL`
        *   **Value**: The backend URL you copied in Part 1 (e.g., `https://ems-backend-xyz.vercel.app`). **Important:** Do NOT include a trailing slash `/`.
5.  Click **"Deploy"**.

---

## Part 3: Verification

1.  Open your **Frontend URL** (e.g., `https://ems-frontend-abc.vercel.app`).
2.  Try to **Login** with the admin credentials:
    *   **Email**: `malik@gmail.com`
    *   **Password**: `malik@125`
3.  If login works and you see the dashboard, your full-stack app is live!

## Troubleshooting

-   **Backend Errors**: Check the "Logs" tab in your Backend Project on Vercel.
-   **Frontend API Errors**: Open Developer Tools (F12) -> Console / Network tab to see if requests are failing. Check if `VITE_API_URL` is set correctly.
-   **Database Issues**: Ensure your Neon database accepts connections from anywhere (0.0.0.0/0) or Vercel's IP range.
