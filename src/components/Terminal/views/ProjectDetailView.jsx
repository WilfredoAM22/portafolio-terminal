export default function ProjectDetailView({project, onBackToProjects, onPrevious, onNext, hasPrevious, hasNext}) {
    return (
        <section className="Terminal-project-detail">
            <button
                type="button"
                onClick={onBackToProjects}
            >
                ← Volver a proyectos
            </button>

            <span>{project.category}</span>

            <h2>{project.title}</h2>

            <p>{project.description}</p>

            <div className="Terminal-project-technologies">
                <h3>Stack tecnológico</h3>

                {project.technologies.map((technology) => (
                    <span key={technology}>{technology}</span>
                ))}
            </div>

            <div className="Terminal-project-features">
                <h3>Implementación</h3>

                {project.features.map((feature) => (
                    <article key={feature.title}>
                        <h4>{feature.title}</h4>
                        <p>{feature.description}</p>
                    </article>
                ))}
            </div>

            <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
            >
                Ver repositorio en GitHub ↗
            </a>
            <div className="detail-pagination" aria-label="Navegar proyectos">
                <button type="button" onClick={onPrevious} disabled={!hasPrevious}>← Anterior</button>
                <button type="button" onClick={onNext} disabled={!hasNext}>Siguiente →</button>
            </div>
        </section>
    );
}
