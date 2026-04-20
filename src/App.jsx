import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Background from './components/Background.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import { ToastProvider } from './components/Toast.jsx'
import { AppProvider } from './context/AppContext.jsx'
import Home from './pages/Home.jsx'
import Markets from './pages/Markets.jsx'
import Parlay from './pages/Parlay.jsx'
import DAO from './pages/DAO.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <Background />
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/markets" element={<Markets />} />
              <Route path="/parlay" element={<Parlay />} />
              <Route path="/dao" element={<DAO />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </ToastProvider>
    </AppProvider>
  )
}
