import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import '@fontsource-variable/dm-sans'
import App from './App'
import './style.css'

// Pages serves the app under the repository path without SPA rewrite rules.
// Hash routes let a shared report or student URL survive a full page reload.
const Router = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>
)
