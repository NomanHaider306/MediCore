import axios from 'axios'

// In development: uses http://localhost:5000 (your local ASP.NET Core API).
// In production:  set VITE_API_URL in your Vercel/Netlify/Render environment
//                 variables to point at your deployed HMSApi URL.
//                 e.g.  VITE_API_URL=https://hmsapi.railway.app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
})

export default api
