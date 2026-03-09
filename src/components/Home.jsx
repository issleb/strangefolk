import { Link } from 'react-router-dom'
import intro from '../data/intro.json'

export default function Home() {
  return (
    <div className="home-hero">
      <img src="./images/Newlogo.jpg" alt="Strange Folk" className="home-logo" />

      <div className="home-intro">
        {intro.text}
      </div>

      <div className="home-nav-grid">
        <Link to="/story" className="home-nav-card">
          <h3>The Secret War 3000</h3>
          <p>Fiction: Lizard Skin Danny</p>
        </Link>
        <Link to="/factions" className="home-nav-card">
          <h3>Factions</h3>
          <p>20 new factions for the Secret War</p>
        </Link>
        <Link to="/types" className="home-nav-card">
          <h3>Character Types</h3>
          <p>Bot 3000 and more</p>
        </Link>
        <Link to="/schticks/bot" className="home-nav-card">
          <h3>Schticks</h3>
          <p>Bot, BioTech, Gun, Hacking, Driving, Group</p>
        </Link>
        <Link to="/skills" className="home-nav-card">
          <h3>New Skills</h3>
          <p>Hacking, Psychic Ability, Robotic Device</p>
        </Link>
        <Link to="/about" className="home-nav-card">
          <h3>About</h3>
          <p>Strange Folk Productions</p>
        </Link>
      </div>
    </div>
  )
}
