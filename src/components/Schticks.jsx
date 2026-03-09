import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import schticks from '../data/schticks.json'

const categories = [
  { key: 'bot', label: 'Bot' },
  { key: 'biotech', label: 'BioTech' },
  { key: 'guns', label: 'Gun' },
  { key: 'hacking', label: 'Hacking' },
  { key: 'driving', label: 'Driving' },
  { key: 'group', label: 'Group' },
]

export default function Schticks() {
  const { category } = useParams()
  const [showStory, setShowStory] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    setShowStory(false)
  }, [category])

  const data = schticks[category]
  if (!data) {
    return (
      <div>
        <h1 className="page-title">Schticks</h1>
        <p>Category not found. Choose from the navigation below:</p>
        <div className="schtick-nav" style={{ marginTop: '1rem' }}>
          {categories.map((cat) => (
            <Link key={cat.key} to={`/schticks/${cat.key}`}>{cat.label}</Link>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">{data.title}</h1>
      <p className="page-subtitle">{data.items.length} schticks</p>

      <div className="schtick-nav">
        {categories.map((cat) => (
          <Link
            key={cat.key}
            to={`/schticks/${cat.key}`}
            className={cat.key === category ? 'active' : ''}
          >
            {cat.label}
          </Link>
        ))}
      </div>

      {data.story && (
        <div className="schtick-story">
          <button
            className="schtick-story-toggle"
            onClick={() => setShowStory(!showStory)}
          >
            {showStory ? 'Hide Story' : 'Read the Story'}
          </button>
          {showStory && (
            <div className="schtick-story-text">{data.story}</div>
          )}
        </div>
      )}

      {data.intro && (
        <div className="schtick-intro">{data.intro}</div>
      )}

      {data.items.map((item, i) => (
        <div key={i} className="schtick-card">
          <h3 className="schtick-name">{item.name}</h3>
          {item.restriction && (
            <p className="schtick-restriction">({item.restriction})</p>
          )}
          <div className="schtick-description">{item.description}</div>
        </div>
      ))}
    </div>
  )
}
