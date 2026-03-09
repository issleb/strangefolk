import { useEffect } from 'react'
import skills from '../data/skills.json'

export default function Skills() {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <div>
      <h1 className="page-title">New Skills</h1>
      <p className="page-subtitle">Skills for the 3000 juncture</p>

      {skills.map((skill, i) => (
        <div key={i} className="skill-card">
          <div className="skill-header">
            <h2 className="skill-name">{skill.name}</h2>
            <span className="skill-attribute">Base Attribute: {skill.baseAttribute}</span>
          </div>
          <p className="skill-restriction">{skill.restriction}</p>

          <div className="skill-section">
            <p className="skill-section-label">Physical Ability</p>
            <p className="skill-section-text">{skill.physicalAbility}</p>
          </div>

          <div className="skill-section">
            <p className="skill-section-label">Knowledge</p>
            <p className="skill-section-text">{skill.knowledge}</p>
          </div>

          <div className="skill-section">
            <p className="skill-section-label">Contacts</p>
            <p className="skill-section-text">{skill.contacts}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
