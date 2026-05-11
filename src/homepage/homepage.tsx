import heroImg from '../assets/hero.png'
import '../App.css'

const Homepage = () => {
  const handleNavigation = (path: string) => {
    window.location.href = path
  }

  return (
    <div className="homepage">
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">Dynamic Form Builder</span>
          <h1>Create, preview, and customize forms in one place</h1>
          <p>
            Build responsive forms and schema-driven inputs with an intuitive generator. Preview instantly and launch your form experience without extra setup.
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => handleNavigation('/generator')}>
              Start Form Generator
            </button>
            <button className="secondary-btn" onClick={() => handleNavigation('/saved-forms')}>
              View Saved Forms
            </button>
            <button className="secondary-btn" onClick={() => handleNavigation('/form')}>
              Open Sample Form
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <img src={heroImg} alt="Form illustration" className="hero-illustration" />
        </div>
      </section>

      <section className="feature-grid">
        <article className="feature-card">
          <h2>Visual form building</h2>
          <p>Choose from text, number, email, checkbox, radio, select, and textarea fields with instant preview.</p>
        </article>
        <article className="feature-card">
          <h2>Schema-driven output</h2>
          <p>Generate structured form schemas and see how each field behaves before deployment.</p>
        </article>
        <article className="feature-card">
          <h2>Clean, modern interface</h2>
          <p>Enjoy a polished experience with responsive layout, accessible buttons, and easy navigation.</p>
        </article>
      </section>
    </div>
  )
}

export default Homepage
