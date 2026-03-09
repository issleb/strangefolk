import { useEffect } from 'react'
import types from '../data/types.json'

export default function Types() {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <div>
      <h1 className="page-title">Character Types</h1>
      <p className="page-subtitle">New character types for the 3000 juncture</p>

      {types.map((type, i) => (
        <div key={i} className="type-card">
          <h2 className="faction-name">{type.name}</h2>

          <blockquote className="type-quote">
            &ldquo;{type.quote}&rdquo;
          </blockquote>

          <div className="type-description">{type.description}</div>

          <div className="type-stats">
            <div className="stat-row">
              <span className="stat-label">Juncture</span>
              <span className="stat-value">{type.juncture}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Attributes</span>
              <span className="stat-value">{type.attributes}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Skills</span>
              <span className="stat-value">{type.skills}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Schticks</span>
              <span className="stat-value">{type.schticks}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Weapons</span>
              <span className="stat-value">{type.weapons}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Wealth</span>
              <span className="stat-value">{type.wealth}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
