export default function ContactView({ socialLinks, selectedSocial }) {
    return (
        <section className="Terminal-contact">
            <h2>Contacto</h2>

            <p>{selectedSocial ? `${selectedSocial.nombre} · ${selectedSocial.url}` : '"Endpoints de contacto disponibles:"'}</p>

            <ul className="Terminal-contact-socials">
                {socialLinks.map(({ nombre, url, icon }) => (
                    <li key={nombre}>
                        <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Visitar ${nombre}`}
                        >
                            <i className={`icon-${icon}`} aria-hidden="true" />
                            <span>{nombre}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}
