
import { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  Globe2,
  Layers3,
  Users
} from 'lucide-react'


const developers = [
  {
    name: 'Developer 1',
    role: 'Project Lead & AI Developer',
    focus: 'Project coordination, AI development and disaster risk prediction',
    image: '/team/226122765.png',
    skills: ['Python', 'Machine Learning', 'Artificial Intelligence'],
    description:
      'Responsible for project coordination, AI model development, disaster risk prediction, and overall system integration.',
    Icon: Cpu
  },

  {
    name: 'Developer 02',
    role: 'AI / Machine Learning Developer',
    focus: 'Risk analysis, model workflows and evaluation',
    image: 'https://randomuser.me/api/portraits/men/32.jpg',
    skills: ['Python', 'Machine Learning', 'Model Evaluation'],
    description:
      'Responsible for developing and evaluating machine learning models for disaster risk analysis.',
    Icon: Cpu
  },
  {
    name: 'Developer 03',
    role: 'Backend & API Developer',
    focus: 'FastAPI services, validation and data processing',
    image: 'https://randomuser.me/api/portraits/women/68.jpg',
    skills: ['Python', 'FastAPI', 'SQL'],
    description:
      'Responsible for backend development, API integration, database operations and data processing.',
    Icon: Database
  },
  {
    name: 'Developer 04',
    role: 'Frontend & UI/UX Developer',
    focus: 'React dashboard, responsive design and interactions',
    image: 'https://randomuser.me/api/portraits/men/46.jpg',
    skills: ['React', 'JavaScript', 'CSS'],
    description:
      'Responsible for dashboard development, user interface design and frontend functionality.',
    Icon: Layers3
  },
  {
    name: 'Developer 05',
    role: 'Geospatial & Live Data Developer',
    focus: 'Maps, satellite feeds and external data integration',
    image: 'https://randomuser.me/api/portraits/women/21.jpg',
    skills: ['GIS', 'Geospatial Analysis', 'API Integration'],
    description:
      'Responsible for geospatial visualization, satellite data processing and live data integration.',
    Icon: Globe2
  }
]

export default function Team() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive(value => (value + 1) % developers.length)
    }, 4500)

    return () => window.clearInterval(timer)
  }, [])

  const member = developers[active]

  const go = (direction) => {
    setActive(value =>
      (value + direction + developers.length) % developers.length
    )
  }

  const ActiveIcon = member.Icon || Code2

  return (
    <div className="page-content team-page">

      {/* Team Hero */}
      <section className="team-hero">
        <div className="team-hero-copy">
          <span className="team-kicker">
            <Users size={14} />
            THE PEOPLE BEHIND THE PLATFORM
          </span>

          <h2>
            Meet the <em>DisasterLens AI</em> team
          </h2>

          <p>
            Five contributors bringing together intelligent analysis,
            live data, geospatial technology and a clear
            emergency-monitoring experience.
          </p>

          <div className="team-count">
            <strong>05</strong>
            <span>Developer roles</span>
            <i>•</i>
            <span>One shared mission</span>
          </div>
        </div>

        <div className="team-orbit" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit-core">
            <Globe2 size={42} />
          </div>
          <span className="orbit-dot dot-a" />
          <span className="orbit-dot dot-b" />
          <span className="orbit-dot dot-c" />
        </div>
      </section>

      {/* Featured Developer */}
      <section className="team-showcase panel">

        <div className="team-showcase-head">
          <div>
            <span className="team-kicker">FEATURED DEVELOPER</span>
            <h3>Our team in focus</h3>
          </div>

          <div className="slide-count">
            {String(active + 1).padStart(2, '0')}
            <span> / 05</span>
          </div>
        </div>

        <div className="team-slide" key={active}>

          <div className="team-photo-wrap">
            <img
              src={member.image}
              alt={`${member.name} profile`}
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />

            <div className="team-photo-fallback">
              {member.name.slice(-2)}
            </div>

            <span className="photo-label">TEAM PROFILE</span>
          </div>

          <div className="team-slide-info">

            <div className="team-role-icon">
              <ActiveIcon size={22} />
            </div>

            <span className="team-number">
              TEAM MEMBER {String(active + 1).padStart(2, '0')}
            </span>

            <h2>{member.name}</h2>
            <h4>{member.role}</h4>
            <p>{member.focus}</p>

            <p>{member.description}</p>

            <div className="team-skills">
              {member.skills?.map(skill => (
                <span key={skill}>{skill}</span>
              ))}
            </div>

            <div className="slide-controls">

              <button
                onClick={() => go(-1)}
                aria-label="Previous developer"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="slide-dots">
                {developers.map((d, i) => (
                  <button
                    key={d.name}
                    className={i === active ? 'active' : ''}
                    onClick={() => setActive(i)}
                    aria-label={`Show ${d.name}`}
                  />
                ))}
              </div>

              <button
                onClick={() => go(1)}
                aria-label="Next developer"
              >
                <ChevronRight size={18} />
              </button>

            </div>
          </div>
        </div>
      </section>

      {/* Developer Cards */}
      <section className="team-grid-section">

        <div className="team-showcase-head">
          <div>
            <span className="team-kicker">OUR CONTRIBUTORS</span>
            <h3>Roles & responsibilities</h3>
          </div>

          <span className="panel-chip">5 TEAM MEMBERS</span>
        </div>

        <div className="team-grid">

          {developers.map((person, i) => {
            const PersonIcon = person.Icon || Code2

            return (
              <button
                className={`team-card ${
                  active === i ? 'team-card-active' : ''
                }`}
                key={person.name}
                onClick={() => setActive(i)}
              >
                <div className="team-card-image">
                  <img
                    src={person.image}
                    alt={`${person.name} profile`}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />

                  <span>{String(i + 1).padStart(2, '0')}</span>
                </div>

                <div className="team-card-copy">
                  <small>
                    DEVELOPER {String(i + 1).padStart(2, '0')}
                  </small>

                  <h4>{person.name}</h4>
                  <p>{person.role}</p>
                </div>

                <PersonIcon
                  className="team-card-icon"
                  size={19}
                />
              </button>
            )
          })}

        </div>

        <p className="team-disclaimer">
          Replace the sample developer names, descriptions and profile
          photographs with your actual team information before
          presenting the project.
        </p>

      </section>
    </div>
  )
}
