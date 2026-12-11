export default function AboutView({ content, selectedIndex = 0, onNavigateToSkills, onNavigateToProjects }) {
    const selectedParagraph = selectedIndex > 0
        ? content.about[selectedIndex - 1]
        : null;

    return (
        <section className="Terminal-about">
            <h2>{content.whoami.greeting}</h2>

            <p>{content.whoami.subtitle}</p>

            {selectedParagraph
                ? <p>{selectedParagraph}</p>
                : <p>{content.whoami.summary}</p>}

            <div className="Terminal-about-actions">
                <button
                    type="button"
                    onClick={onNavigateToSkills}
                >
                    Ver tecnologías
                </button>

                <button
                    type="button"
                    onClick={onNavigateToProjects}
                >
                    Ver proyectos
                </button>
            </div>
        </section>
    );
}
