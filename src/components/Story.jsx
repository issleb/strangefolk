import { useEffect } from 'react'
import story from '../data/story.json'

export default function Story() {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <div>
      <h1 className="page-title">{story.title}</h1>
      <p className="page-subtitle">{story.subtitle}</p>
      <div className="story-text">{story.text}</div>
    </div>
  )
}
