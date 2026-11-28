
import React from 'react'
import './TeamAbout.css'

const teamMembers = [
  {
    name: 'Developer 1',
    role: 'Project Lead & AI Developer',
    image: '/team/226122765.png',
    skills: ['Python', 'Machine Learning', 'Artificial Intelligence'],
    description:
      'Responsible for project coordination, AI model development, disaster risk prediction, and overall system integration.'
  },


  {
    name: 'Developer 2',
    role: 'Frontend Developer',
    image: '/team/member2.jpg',
    skills: ['React', 'JavaScript', 'CSS'],
    description:
      'Responsible for designing the user interface, interactive dashboard, visualizations and user experience.'
  },
  {
    name: 'Developer 3',
    role: 'Backend Developer',
    image: '/team/member3.jpg',
    skills: ['Python', 'FastAPI', 'SQL'],
    description:
      'Responsible for backend development, API integration, database management and server-side operations.'
  },
  {
    name: 'Developer 4',
    role: 'Geospatial & Data Analyst',
    image: '/team/member4.jpg',
    skills: ['GIS', 'GeoPandas', 'Satellite Data'],
    description:
      'Responsible for geospatial analysis, satellite imagery, disaster mapping and geographical visualization.'
  },
  {
    name: 'Developer 5',
    role: 'Research & Documentation',
    image: '/team/member5.jpg',
    skills: ['Data Analysis', 'Research', 'Testing'],
    description:
      'Responsible for research, data collection, system testing, documentation and project validation.'
  }
]

function TeamAbout() {
  return (
    <div className="team-about-page">

      {/* ABOUT PROJECT */}
      <section className="about-hero">
        <span className="about-tag">ABOUT OUR PROJECT</span>

        <h1>DisasterLens AI</h1>

        <h2>
          Intelligent Disaster Detection, Risk Prediction
          & Emergency Response System
        </h2>

        <p>
          DisasterLens AI is an intelligent disaster management
          platform designed to support disaster preparedness,
          real-time monitoring, risk prediction and post-disaster
          recovery using Artificial Intelligence, Machine Learning,
          geospatial technologies and live data.
        </p>

        <div className="about-stats">
          <div>
            <strong>5</strong>
            <span>Developers</span>
          </div>
          <div>
            <strong>AI + GIS</strong>
            <span>Core Technologies</span>
          </div>
          <div>
            <strong>3 Stages</strong>
            <span>Disaster Lifecycle</span>
          </div>
        </div>
      </section>

      {/* PROJECT OBJECTIVES */}
      <section className="about-section">
        <h2>Our Objectives</h2>

        <div className="about-grid">
          <article className="about-card">
            <h3>Early Detection</h3>
            <p>
              Identify disaster-related patterns using satellite
              imagery, weather information and live data sources.
            </p>
          </article>

          <article className="about-card">
            <h3>Risk Prediction</h3>
            <p>
              Assess disaster risk using rainfall, elevation,
              terrain slope, land cover and historical information.
            </p>
          </article>

          <article className="about-card">
            <h3>Emergency Response</h3>
            <p>
              Support emergency monitoring, incident management,
              shelter information and evacuation planning.
            </p>
          </article>

          <article className="about-card">
            <h3>Recovery Assessment</h3>
            <p>
              Support post-disaster damage assessment, recovery
              monitoring and analytical reporting.
            </p>
          </article>
        </div>
      </section>

      {/* DISASTER LIFECYCLE */}
      <section className="about-section">
        <h2>Disaster Management Lifecycle</h2>

        <div className="lifecycle-grid">
          <article className="lifecycle-card">
            <span>01</span>
            <h3>Before Disaster</h3>
            <p>
              Risk assessment, weather monitoring, hazard prediction
              and preparedness planning.
            </p>
          </article>

          <article className="lifecycle-card">
            <span>02</span>
            <h3>During Disaster</h3>
            <p>
              Live disaster monitoring, hotspot detection, alerts
              and emergency response support.
            </p>
          </article>

          <article className="lifecycle-card">
            <span>03</span>
            <h3>After Disaster</h3>
            <p>
              Damage assessment, recovery tracking, analytics
              and disaster reporting.
            </p>
          </article>
        </div>
      </section>

      {/* TEAM MEMBERS */}
      <section className="about-section team-section">
        <div className="team-heading">
          <span className="about-tag">MEET OUR TEAM</span>
          <h2>The Developers Behind DisasterLens AI</h2>
          <p>
            Five developers working together to build an intelligent
            disaster management solution.
          </p>
        </div>

        <div className="team-grid">
          {teamMembers.map((member, index) => (
            <article className="team-card" key={member.name}>
              <div className="team-photo">
                <img
                  src={member.image}
                  alt={member.name}
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                  }}
                />
                <span className="member-number">
                  DEVELOPER 0{index + 1}
                </span>
              </div>

              <div className="team-info">
                <h3>{member.name}</h3>
                <h4>{member.role}</h4>

                <p>{member.description}</p>

                <div className="skill-list">
                  {member.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* TECHNOLOGIES */}
      <section className="about-section">
        <h2>Technologies We Use</h2>

        <div className="technology-list">
          {[
            'Python',
            'React.js',
            'FastAPI',
            'Machine Learning',
            'Deep Learning',
            'SQLAlchemy',
            'Leaflet Maps',
            'NASA FIRMS',
            'Weather APIs',
            'Geospatial Analysis',
            'Satellite Imagery',
            'GIS'
          ].map((technology) => (
            <span key={technology}>{technology}</span>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="team-footer">
        <h2>Building a Safer and More Resilient Future</h2>
        <p>
          DisasterLens AI — Intelligent Disaster Detection,
          Risk Prediction & Emergency Response System.
        </p>
        <span>Developed as a B.Tech Major Project</span>
      </footer>

    </div>
  )
}

export default TeamAbout
