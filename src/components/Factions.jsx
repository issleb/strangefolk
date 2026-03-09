import { useEffect } from 'react'
import factions from '../data/factions.json'

export default function Factions() {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <div>
      <h1 className="page-title">Factions</h1>
      <p className="page-subtitle">{factions.length} factions vying for control of the XenoZone</p>

      {factions.map((faction, i) => (
        <div key={i} className="faction-card">
          <h2 className="faction-name">{faction.name}</h2>
          <blockquote className="faction-quote">
            &ldquo;{faction.quote}&rdquo;
            <span className="faction-attribution">&mdash; {faction.attribution}</span>
          </blockquote>
          <p className="faction-description">{faction.description}</p>
        </div>
      ))}
    </div>
  )
}
