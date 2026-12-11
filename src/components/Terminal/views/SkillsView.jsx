export default function SkillsView({ skills = [], selectedIndex = 0, onNavigateToProjects }) {
    return (
        <section className="Terminal-skills">
            <h2>Tecnologías y competencias</h2>

            <div className="Terminal-skills-grid">
                {skills.map((skill, index) => (
                    <article
                        className={`Terminal-skill-card ${index === selectedIndex ? 'is-selected' : ''}`}
                        key={skill}
                    >
                        <span>{String(index + 1).padStart(2, '0')} · STACK</span>
                        <h3>{skill.split('·')[0].replace(/^•\s*/, '').trim()}</h3>
                        {index === selectedIndex && <p>{skill}</p>}
                    </article>
                ))}
            </div>

            <button
                type="button"
                onClick={onNavigateToProjects}
            >
                Ver proyectos
            </button>
        </section>
    );
}
