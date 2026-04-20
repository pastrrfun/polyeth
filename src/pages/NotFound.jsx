import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <div className="font-display text-7xl md:text-8xl font-bold text-wireframe-strong mb-4">404</div>
      <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">Off the grid.</h1>
      <p className="text-plum-200/70 mb-6">That page doesn't exist on pastrr.</p>
      <Link to="/" className="btn-primary text-white font-medium px-5 py-2.5 rounded-lg inline-block">
        Back to home
      </Link>
    </div>
  )
}
