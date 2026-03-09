import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Home from './components/Home'
import Story from './components/Story'
import Factions from './components/Factions'
import Types from './components/Types'
import Schticks from './components/Schticks'
import Skills from './components/Skills'
import About from './components/About'

function App() {
  return (
    <>
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/story" element={<Story />} />
          <Route path="/factions" element={<Factions />} />
          <Route path="/types" element={<Types />} />
          <Route path="/schticks/:category" element={<Schticks />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
      <footer className="site-footer">
        &copy; 2000 Strange Folk Productions
      </footer>
    </>
  )
}

export default App
