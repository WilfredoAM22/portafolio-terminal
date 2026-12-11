export default function ProjectsView({ projects, onOpenProject }) {
    return (
        <section className="Terminal-projects">
            <h2>Proyectos destacados</h2>

            <div className="Terminal-projects-list">
                {projects.map((project) => (
                    <article
                        key={project.id}
                        className="Terminal-project"
                    >
                        <span>{project.id}</span>

                        <h3>{project.title}</h3>

                        <p>{project.description}</p>

                        <p>{project.stack}</p>

                        <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Ver repositorio ↗
                        </a>

                        <button
                            type="button"
                            onClick={() => onOpenProject(project.slug)}
                        >
                            Ver detalles
                        </button>
                    </article>
                ))}
            </div>
        </section>
    );
}
