
export default function HelpView({commands, selectedCommand, onRunCommand}) {
    return (
        <section className="Terminal-help">
            <h2>Comandos disponibles</h2>

            <p>
                Explora mi stack técnico y proyectos en producción,
                o escríbeme para hablar de tu próximo reto.
            </p>

            <ul className="Terminal-help-commands">
                {commands.map(({name, description}) => (
                    <li className={selectedCommand?.name === name ? 'is-selected' : ''} key={name}>
                        <code>{name}</code>
                        <span>{description}</span>

                        <button
                            type="button"
                            className="Terminal-help-command-run"
                            aria-label={`Ejecutar ${name}`}
                            onClick={() => onRunCommand(name)}
                        >
                            →
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
