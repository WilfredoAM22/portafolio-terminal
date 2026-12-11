import {useState} from 'react';
import './components/styles/terminal.css';
import useAudioUnlock from './hooks/useAudioUnlock.js';
import Terminal from './components/Terminal/Terminal.jsx';
import {
    activarAudio,
    sonidoModoCli,
    sonidoModoInteractivo,
    sonidoVolver,
} from './components/Terminal/sonido.js';
import {portfolioContent} from './data/portfolioContent.js';
import {socialLinks} from './data/socialLinks.js';

const modes = [
    {id: 'WELCOME', label: 'Welcome'},
    {id: 'INTERACTIVE', label: 'Interactive'},
    {id: 'CLI', label: 'CLI'},
];

function WelcomeDashboard() {
    const {whoami, about, skillTags, projectList, contact} = portfolioContent;

    return (
        <aside className="welcome-dashboard" aria-label="Resumen del portafolio">
            <section className="control-panel profile-panel">
                <PanelHeading number="01" title="Perfil" />
                <h2>{whoami.subtitle}</h2>
                <p>{whoami.summary}</p>
                {about.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </section>

            <section className="control-panel stack-panel">
                <PanelHeading number="02" title="Stack" />
                <div className="tag-list">
                    {skillTags.map((skill) => <span className="tag-key" key={skill}>{skill}</span>)}
                </div>
                <ul className="data-list">
                    {portfolioContent.skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
            </section>

            <section className="control-panel orders-panel">
                <PanelHeading number="03" title="Órdenes de trabajo" />
                <div className="order-list">
                    {projectList.map((project) => (
                        <article className="order-row" key={project.slug}>
                            <span className="order-id">OT-{project.id}</span>
                            <div>
                                <h3>{project.title}</h3>
                                <p>{project.description}</p>
                            </div>
                            <span className="order-stack">{project.stack}</span>
                            <a className="key-button order-link" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                                Ver repositorio <span aria-hidden="true">↗</span>
                            </a>
                        </article>
                    ))}
                </div>
            </section>

            <section className="control-panel contact-panel">
                <PanelHeading number="04" title="Contacto" />
                <p>{contact[0]}</p>
                <div className="contact-actions">
                    <a className="key-button key-button--accent" href="/documents/Wilfredo_Alexis_Mariano_CV_ES.pdf" download>
                        Descargar CV (ES)
                    </a>
                    <a className="key-button" href="/documents/Wilfredo_Alexis_Mariano_CV_EN.pdf" target="_blank" rel="noopener noreferrer">
                        CV (EN) ↗
                    </a>
                    {socialLinks.map((social) => (
                        <a className="key-button" href={social.url} key={social.nombre} target="_blank" rel="noopener noreferrer">
                            {social.nombre} ↗
                        </a>
                    ))}
                </div>
            </section>
        </aside>
    );
}

function PanelHeading({number, title}) {
    return <h2 className="panel-heading">{number} · {title}</h2>;
}

const App = () => {
    const [appMode, setAppMode] = useState('WELCOME');
    const [interactionMode, setInteractionMode] = useState('INTERACTIVE');
    useAudioUnlock();

    const handleModeChange = (mode) => {
        const currentMode = appMode === 'WELCOME' ? 'WELCOME' : interactionMode;
        if (mode === currentMode) return;

        const sound = mode === 'CLI'
            ? sonidoModoCli
            : mode === 'INTERACTIVE'
                ? sonidoModoInteractivo
                : sonidoVolver;
        void activarAudio()
            .then(sound)
            .catch((error) => console.warn('No se pudo reproducir el sonido de navegación:', error));

        if (mode === 'WELCOME') {
            setAppMode('WELCOME');
            return;
        }

        setInteractionMode(mode);
        setAppMode('TERMINAL');
    };

    const activeMode = appMode === 'WELCOME' ? 'WELCOME' : interactionMode;

    return (
        <div className={`app-shell app-shell--${activeMode.toLowerCase()}`}>
            <header className="top-bar">
                <div className="container top-bar-inner">
                    <div className="brand-block">
                        <span className="brand-badge" aria-hidden="true">&gt;_</span>
                        <div>
                            <strong>Wilfredo A. Mariano</strong>
                            <span>Software Developer · Backend</span>
                        </div>
                    </div>
                    <div className="header-meta">
                        <span>Ref. PORT-2026 · Portafolio personal</span>
                        <span className="status-indicator"><i aria-hidden="true" /> Disponible para nuevos retos</span>
                    </div>
                </div>
            </header>

            <div className="container mode-selector" role="group" aria-label="Modo de visualización">
                {modes.map(({id, label}) => (
                    <button
                        key={id}
                        type="button"
                        className={`mode-option ${activeMode === id ? 'active' : ''}`}
                        aria-pressed={activeMode === id}
                        onClick={() => handleModeChange(id)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <main className={`container main-panel main-panel--${activeMode.toLowerCase()}`}>
                <Terminal
                    appMode={appMode}
                    setAppMode={setAppMode}
                    interactionMode={interactionMode}
                    setInteractionMode={setInteractionMode}
                    sonido
                />
                {activeMode === 'WELCOME' && <WelcomeDashboard />}
            </main>
        </div>
    );
};

export default App;
