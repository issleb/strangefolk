import { useEffect } from 'react'

export default function About() {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <div>
      <h1 className="page-title">About</h1>
      <p className="page-subtitle">Strange Folk Productions</p>

      <div className="about-section">
        <h2>What is Strange Folk?</h2>
        <p>
          Strange Folk is a fan-created sourcebook expansion for Feng Shui, the classic
          Hong Kong action movie roleplaying game by Daedalus Entertainment (now Atlas Games).
          Originally published online around the year 2000, Strange Folk introduces a new
          juncture -- the year 3000 -- along with new factions, character types, schticks,
          and skills for use with the Feng Shui RPG system.
        </p>
        <p>
          The expansion takes the Secret War into the far future, where free-thinking robots,
          warring psychic factions, alien worship cults, ninja clans, hacker gangs, and
          mercenary armies clash in the lawless XenoZone on the planet Hearth. The setting
          blends cyberpunk, space opera, and the over-the-top action movie style that
          defines Feng Shui.
        </p>
      </div>

      <div className="about-section">
        <h2>The XenoZone</h2>
        <p>
          The XenoZone is a lawless region on the planet Hearth that serves as a haven
          for illegal lifeforms, outlaws, rebels, and anyone looking to escape the reach
          of the Planetary Union. It is the primary setting for Strange Folk adventures,
          featuring cities like Xentropolis, Arcadia, Garbage Hill, and Gunpoint -- each
          ruled by their own XenoBarons.
        </p>
      </div>

      <div className="about-section">
        <h2>Content</h2>
        <p>
          This sourcebook includes 20 new factions with detailed descriptions and
          epigraph quotes, the Bot 3000 character type, over 60 new schticks across
          six categories (Bot, BioTech, Gun, Hacking, Driving, and Group), three new
          skills (Hacking, Psychic Ability, and Robotic Device), and original fiction
          featuring characters like Lizard Skin Danny, Pontiff Pete III, Sunday,
          and Gus "Sink Man" Dallas.
        </p>
      </div>

      <div className="about-section">
        <h2>Credits</h2>
        <p>
          All material is &copy; 2000 Strange Folk Productions. Feng Shui is a
          trademark of Daedalus Entertainment / Atlas Games. Strange Folk is an
          unofficial fan supplement and is not affiliated with or endorsed by the
          publishers of Feng Shui.
        </p>
        <p>
          This site is a preservation and modernization of the original Strange Folk
          website, which was built with Dreamweaver circa 2000. The content has been
          faithfully extracted and presented in a modern web format.
        </p>
      </div>

      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <img
          src="./images/cover.gif"
          alt="Strange Folk Cover Art"
          style={{ maxWidth: '300px', width: '100%', borderRadius: '6px', border: '1px solid #222' }}
        />
      </div>
    </div>
  )
}
