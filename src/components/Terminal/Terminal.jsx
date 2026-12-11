import {useEffect, useRef, useState} from 'react';
import {availableCommands} from '../../data/command.js';
import {portfolioContent} from '../../data/portfolioContent.js';
import {sendContactMessage} from '../../services/contact.js';
import CommandSuggestions from './CommandSuggestions.jsx';
import {socialLinks} from '../../data/socialLinks.js';
import SkillsView from "./views/SkillsView.jsx";
import HelpView from "./views/HelpView.jsx";
import AboutView from "./views/AboutView.jsx";
import ContactView from "./views/ContactView.jsx";
import ContactFormView from "./views/ContactFormView.jsx";
import ProjectDetailView from "./views/ProjectDetailView.jsx";
import {
    activarAudio,
    sonidoApertura,
    sonidoAutocompletar,
    sonidoBorrar,
    sonidoCancelar,
    sonidoClear,
    sonidoError,
    sonidoEnviando,
    sonidoExito,
    sonidoFalloEnvio,
    sonidoNavegar,
    sonidoVolver,
    sonidoTecla,
} from './sonido.js';
import TerminalHistory from './TerminalHistory.jsx';
import TerminalShell from './TerminalShell.jsx';
import TerminalWelcome from './TerminalWelcome.jsx';

const APP_MODE = {WELCOME: 'WELCOME', TERMINAL: 'TERMINAL'};
const INTERACTION_MODE = {INTERACTIVE: 'INTERACTIVE', CLI: 'CLI'};
const TERMINAL_STATE = {
    NORMAL: 'NORMAL',
    WRITING: 'WRITING',
    SENDING: 'SENDING',
    RESULT: 'RESULT',
    SELECTING_CV: 'SELECTING_CV',
};
const CONTACT_FIELDS = [{key: 'name', label: 'Nombre'}, {key: 'email', label: 'Correo electrónico'}, {
    key: 'subject',
    label: 'Asunto'
}, {key: 'message', label: 'Mensaje'},];

const CV_FILES = {
    en: {
        url: '/documents/Wilfredo_Alexis_Mariano_CV_EN.pdf', filename: 'Wilfredo_Alexis_Mariano_CV_EN.pdf',
    },
    es: {url: '/documents/Wilfredo_Alexis_Mariano_CV_ES.pdf', filename: 'Wilfredo_Alexis_Mariano_CV_ES.pdf',},
};

const EMPTY_CONTACT = {name: '', email: '', subject: '', message: '',};

const commandDescriptions = availableCommands
    .map(({name, description}) => `${name.padEnd(10)} ${description}`)
    .join('\n');

const knownCommands = new Set(availableCommands.map(({name}) => name));
const commandNamesByLength = [...knownCommands].sort((first, second) => second.length - first.length);
const sectionCommands = availableCommands
    .filter(({shortcut}) => shortcut)
    .sort((first, second) => first.shortcut.localeCompare(second.shortcut));

function getInteractiveItems(view) {
    if (view === 'about') {
        return [
            {id: 'profile', fileName: 'info', description: portfolioContent.whoami.summary},
            ...portfolioContent.about.map((description, index) => ({
                id: `about-${index}`,
                fileName: `${String(index + 1).padStart(2, '0')}.md`,
                description,
            })),
        ];
    }

    if (view === 'skills') {
        return portfolioContent.skills.map((description, index) => ({
            id: `skill-${index}`,
            label: description.split('·')[0].replace(/^•\s*/, '').trim(),
            description,
        }));
    }

    if (view === 'projects') {
        return portfolioContent.projectList;
    }

    if (view === 'contact') {
        return socialLinks;
    }

    if (view === 'help') {
        return availableCommands;
    }

    if (view === 'credits' || view === 'rm-rf') {
        const command = availableCommands.find(({name}) => name === (view === 'rm-rf' ? 'rm -rf' : 'credits'));
        return command ? [command] : [];
    }

    if (view === 'escribeme') {
        return [{id: 'contact-form', label: 'Formulario de contacto', description: 'Formulario de contacto'}];
    }

    return [];
}

function Terminal({
                      appMode,
                      setAppMode,
                      interactionMode,
                      setInteractionMode,
                      sonido = true,
                      titulo = 'wilfredo@portfolio — terminal',
                  }) {

    const [route, setRoute] = useState({
        view: 'welcome',
        command: 'welcome',
        path: '~/portfolio',
        params: {},
    });
    const [prompt, setPrompt] = useState('');
    const [history, setHistory] = useState([]);
    const [historyEpoch, setHistoryEpoch] = useState(0);
    const [isOutputTyping, setIsOutputTyping] = useState(false);
    const [isBooting, setIsBooting] = useState(true);
    const [terminalState, setTerminalState] = useState(TERMINAL_STATE.NORMAL);
    const [writingStep, setWritingStep] = useState(0);
    const [contactDraft, setContactDraft] = useState(EMPTY_CONTACT);
    const [contactStatus, setContactStatus] = useState('');
    const [interactiveNotice, setInteractiveNotice] = useState('');
    const [result, setResult] = useState(null);

    const inputRef = useRef(null);
    const interactiveDetailRef = useRef(null);
    const pendingInteractiveScrollRef = useRef(false);
    const isSendingRef = useRef(false);
    const crashTimerRef = useRef(null);
    const isTerminalMode = appMode === APP_MODE.TERMINAL;
    const isInteractiveMode = interactionMode === INTERACTION_MODE.INTERACTIVE;
    const isCliMode = interactionMode === INTERACTION_MODE.CLI;
    const navigateTo = (view, command = view, params = {}) => {
        pendingInteractiveScrollRef.current = true;
        setRoute({
            view,
            command,
            path: view === 'projects' && params.slug
                ? `~/portfolio/projects/${params.slug}`
                : `~/portfolio/${view}`,
            params,
        });
    };
    useEffect(() => {

        if (sonido) {
            sonidoApertura();
        }

        const unlockAudio = () => {
            void activarAudio();
        };

        window.addEventListener('pointerdown', unlockAudio, {once: true});
        window.addEventListener('keydown', unlockAudio, {once: true});

        return () => {
            window.removeEventListener('pointerdown', unlockAudio);
            window.removeEventListener('keydown', unlockAudio);
        };
    }, [sonido]);

    useEffect(() => {
        if (isTerminalMode && isCliMode && !isOutputTyping) {
            inputRef.current?.focus();
        }
    }, [isTerminalMode, isCliMode, isOutputTyping]);

    useEffect(() => () => {
        window.clearTimeout(crashTimerRef.current);
        document.body.classList.remove('is-crash-simulating');
    }, []);

    const triggerCrashSimulation = () => {
        window.clearTimeout(crashTimerRef.current);
        document.body.classList.add('is-crash-simulating');
        crashTimerRef.current = window.setTimeout(() => {
            document.body.classList.remove('is-crash-simulating');
            crashTimerRef.current = null;
        }, 2800);
    };

    const handleBootComplete = () => {
        setIsBooting(false);
    };

    const appendHistory = (command, response, error = false, variant) => {
        if (isCliMode) setIsOutputTyping(true);
        setHistory((previousHistory) => [
            ...previousHistory,
            {tipo: 'comando', texto: command, sonidoFinal: 'enter'},
            {tipo: 'respuesta', texto: response, error, variant},
        ]);
    };


    const reproducir = (efecto) => {
        if (!sonido) {
            return;
        }

        void activarAudio()
            .then(() => {
                efecto();
            })
            .catch((error) => {
                console.warn('No se pudo reproducir el sonido:', error);
            });
    };

    const triggerDownload = ({url, filename}) => {
        const link = document.createElement('a');

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const cancelFlow = () => {reproducir(sonidoCancelar);};

    const resetContact = () => {
        setTerminalState(TERMINAL_STATE.NORMAL);
        setWritingStep(0);
        setContactDraft(EMPTY_CONTACT);
        setContactStatus('');
        setResult(null);
    };

    const sendContact = async () => {
        if (isSendingRef.current) {
            return;
        }
        isSendingRef.current = true;
        setTerminalState(TERMINAL_STATE.SENDING);
        setContactStatus('Desplegando tu mensaje…');
        reproducir(sonidoEnviando);
        try {
            await sendContactMessage(contactDraft);
            setResult({
                success: true,
                message: '¡Mensaje en producción! Gracias por escribirme, te respondo pronto.',
            });
            reproducir(sonidoExito);
        } catch (error) {
            setResult({
                success: false,
                message: `¡Ups! Algo falló en el deploy del mensaje. Por favor, inténtalo de nuevo. ${error.message}`,
            });
            reproducir(sonidoFalloEnvio);
        } finally {
            isSendingRef.current = false;
            setContactStatus('');
            setTerminalState(TERMINAL_STATE.RESULT);
        }
    };

    const executeCommand = (command) => {
        const normalizedInput = command.trim().toLowerCase();
        const matchedCommand = commandNamesByLength.find((name) =>
            normalizedInput === name || normalizedInput.startsWith(`${name} `),
        );
        const normalizedCommand = matchedCommand ?? normalizedInput.split(/\s+/)[0];
        const args = normalizedInput.slice(normalizedCommand.length).trim().split(/\s+/).filter(Boolean);

        if (!normalizedCommand) {
            return;
        }
        let response;
        let responseLinks = null;
        let error = false;
        let variant;

        const sound = knownCommands.has(normalizedCommand)
            ? 'enter'
            : 'error';

        switch (normalizedCommand) {
            case 'help':
                if (isInteractiveMode) navigateTo('help');
                response = [
                    'Echa un vistazo a lo que construyo, revisa mi stack o envíame un mensaje.',
                    '', 'Comandos disponibles:', commandDescriptions,
                ].join('\n');
                break;

            case 'about':
                if (isInteractiveMode) navigateTo('about');
                response = portfolioContent.about.join('\n');
                break;


            case 'contact':
                if (isInteractiveMode) navigateTo('contact');

                response = portfolioContent.contact.join('\n');
                responseLinks = socialLinks;
                break;

            case 'skills':
                if (isInteractiveMode) navigateTo('skills');
                response = portfolioContent.skills.join('\n');
                break;

            case 'projects':
                if (args[0] === '--open') {
                    const slug = args[1];
                    const itemIndex = portfolioContent.projectList.findIndex((project) => project.slug === slug);
                    if (itemIndex >= 0) {
                        if (isInteractiveMode) {
                            navigateTo('projects', normalizedInput, {slug, itemIndex});
                        }

                        response = `Inicializando proyectos: ${slug}`;
                    } else {
                        response = 'zsh: proyecto no encontrado. Ejecuta \'projects\' para listar los disponibles.';
                        error = true;
                    }
                } else {
                    if (isInteractiveMode) navigateTo('projects');

                    response = portfolioContent.projects.join('\n');
                }
                break;

            case 'download-cv':
                setTerminalState(TERMINAL_STATE.SELECTING_CV);
                setInteractiveNotice('');

                response = [
                    'Currículum disponible (escribe un número):',
                    '  [1] English version (PDF)',
                    '  [2] Versión en español (PDF)',
                    '  [3] Descargar ambos',
                    "Escribe 'cancelar' para salir.",
                ].join('\n');
                break;

            case 'escribeme':
                if (isInteractiveMode) {
                    navigateTo('escribeme');
                }

                if (isCliMode) {
                    setContactDraft(EMPTY_CONTACT);
                    setWritingStep(0);
                    setContactStatus(
                        'Iniciando contacto directo (escribe \'cancelar\' en cualquier momento).\n' +
                        '[1/3] Nombre:\n'
                    );
                    setTerminalState(TERMINAL_STATE.WRITING);
                }

                response = 'Iniciando secuencia de contacto...\n';
                break;

            case 'clear':
                if (isInteractiveMode) navigateTo('help');
                if (sonido) {
                    sonidoClear();
                }

                if (isCliMode) setIsOutputTyping(true);
                setHistory([
                    {
                        tipo: 'comando',
                        texto: normalizedCommand,
                        sonidoFinal: null,
                    },
                    {
                        tipo: 'respuesta',
                        texto: `Comandos disponibles (ejecuta uno o escribe 'help'):
                        \n${commandDescriptions}`,
                    },
                ]);

                setHistoryEpoch((epoch) => epoch + 1);
                return;

            case 'cancelar':
                response = 'No hay ningún proceso activo para abortar.\n';
                break;

            case 'exit':
                response = 'Terminando sesión interactiva...\n';
                setAppMode(APP_MODE.WELCOME);
                setInteractionMode(INTERACTION_MODE.INTERACTIVE);
                navigateTo('welcome');
                break;

            case 'rm -rf':
                if (isInteractiveMode) navigateTo('rm-rf');
                triggerCrashSimulation();
                response = [
                    '⚠ ALERTA CRÍTICA: ¿De verdad intentaste ejecutar rm -rf aquí?',
                    'Destino: ~/portfolio (y mi existencia digital)',
                    '[  0%] Desmontando componentes con profundo rencor...',
                    '[ 42%] Eliminando proyectos... aunque ese último commit daba pena.',
                    '[ 87%] Integridad crítica. Guardando tu IP en mi lista negra...',
                    '[100%] PORTAFOLIO DESTRUIDO. Qué vacío se siente todo.',
                    '...',
                    'REINICIANDO NÚCLEO DE PACIENCIA...',
                    '✓ Recuperación completada. Te perdono, pero no lo vuelvas a intentar.',
                    'SIMULACIÓN: no se ejecutó rm -rf ni se modificó ningún archivo o carpeta.',
                ].join('\n');
                variant = 'warning';
                break;

            case 'credits':
                if (isInteractiveMode) navigateTo('credits');
                response = [
                    'TECNOLOGÍAS: HTML5 | CSS3 | JavaScript.',
                    'LIBRERÍAS Y FRAMEWORKS: React 19 | React DOM 19.',
                    'FRONTEND: Vite 8.',
                    'BACKEND: Java | Spring Boot',
                    'ARQUITECTURA: componentes React | Estilos CSS | Comunicación frontend-backend.',
                    'ATRIBUCIÓN DE DISEÑO: Desarrollo e implementación propios.',
                ].join('\n');
                break;

            default:
                response = `bash: comando no reconocido. Ejecuta 'help' para listar las opciones. ${normalizedCommand}`;
                error = true;
                break;
        }
        if (isInteractiveMode) {
            const isOpeningProject =
                normalizedCommand === 'projects' && args[0] === '--open';

            let efecto = sonidoNavegar;
            if (error) {
                efecto = sonidoError;
            } else if (normalizedCommand === 'exit') {
                efecto = sonidoVolver;
            } else if (normalizedCommand === 'cancelar') {
                efecto = sonidoCancelar;
            } else if (isOpeningProject) {
                efecto = sonidoAbrirProyecto;
            }

            if (efecto) {
                reproducir(efecto);
            }
        }

        if (isCliMode) {
            setIsOutputTyping(true);
            setHistory((previousHistory) => [
                ...previousHistory,
                {tipo: 'comando', texto: normalizedInput, sonidoFinal: sound},
                {tipo: 'respuesta', texto: response, error, variant, links: responseLinks},
            ]);
        }
    };
    const handleWritingInput = (value) => {
        const normalizedValue = value.trim();

        if (normalizedValue.toLowerCase() === 'cancelar') {
            cancelFlow();

            appendHistory(
                'cancelar',
                'Proceso abortado. Volviendo al prompt principal.\n',
            );

            resetContact();
            return;
        }

        if (writingStep === CONTACT_FIELDS.length) {
            if (['enviar', 'si', 'sí'].includes(normalizedValue.toLowerCase())) {
                void sendContact();
            } else if (normalizedValue.toLowerCase() === 'no') {
                cancelFlow();

                appendHistory(
                    'cancelar',
                    'Subproceso terminado. Volviendo a la shell principal.',
                );

                resetContact();
            } else {
                setContactStatus(
                    'Escribe \'enviar\' para iniciar el deploy o \'cancelar\' para abortar.\n',
                );
            }

            return;
        }

        const field = CONTACT_FIELDS[writingStep];

        if (!normalizedValue) {
            setContactStatus(
                `${field.label} Parámetro requerido. Ingresa un valor válido o escribe 'cancelar' para abortar.`,
            );
            return;
        }

        if (
            field.key === 'email' &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedValue)
        ) {
            setContactStatus(
                'Error: formato de correo inválido (ej. nombre@dominio.com). Inténtalo de nuevo o escribe \'cancelar\' para abortar.\n',
            );
            return;
        }

        setContactDraft((previousDraft) => ({
            ...previousDraft,
            [field.key]: normalizedValue,
        }));

        if (writingStep === CONTACT_FIELDS.length - 1) {
            setWritingStep(CONTACT_FIELDS.length);

            setContactStatus(
                'Payload listo. Escribe \'enviar\' para iniciar el deploy o \'cancelar\' para abortar.\n',
            );

            return;
        }

        const nextField = CONTACT_FIELDS[writingStep + 1];

        setWritingStep((step) => step + 1);
        setContactStatus(`${nextField.label}:`);
    };

    const handleCvSelection = (value) => {
        const normalizedValue = value.trim().toLowerCase();

        if (normalizedValue === 'cancelar') {
            cancelFlow();
            setTerminalState(TERMINAL_STATE.NORMAL);
            const response = 'Descarga cancelada. Volviendo a la shell principal.';
            if (isCliMode) appendHistory('cancelar', `${response}\n`);
            else setInteractiveNotice(response);
            return;
        }

        let response;

        switch (normalizedValue) {
            case '1':
                triggerDownload(CV_FILES.en);
                response = 'Descargando CV (EN)... Volviendo a la shell principal.';
                break;

            case '2':
                triggerDownload(CV_FILES.es);
                response = 'Descargando CV (ES)... Volviendo a la shell principal.';
                break;

            case '3':
                triggerDownload(CV_FILES.en);
                triggerDownload(CV_FILES.es);
                response = 'Descargando CV (EN + ES)... Volviendo a la shell principal.';
                break;

            default:
                if (isCliMode) {
                    appendHistory(
                        value,
                        "Error: opción inválida. Ingresa 1, 2, 3 o escribe 'cancelar' para abortar.",
                        true,
                    );
                } else {
                    setInteractiveNotice("Error: opción inválida. Ingresa 1, 2, 3 o cancela.");
                }
                return;
        }

        void reproducir(sonidoExito);
        if (isCliMode) appendHistory(value, response);
        else setInteractiveNotice(response);
        setTerminalState(TERMINAL_STATE.NORMAL);
    };

    const handleContactSubmit = async (event) => {
        event.preventDefault();

        if (isSendingRef.current ||  isOutputTyping) {
            return;
        }

        if (
            !contactDraft.name ||
            !contactDraft.subject ||
            !contactDraft.email ||
            !contactDraft.message
        ) {
            reproducir(sonidoError);
            setTerminalState(TERMINAL_STATE.RESULT);
            setResult({
                success: false,
                message: 'Error: payload incompleto. Completa todos los campos requeridos antes de iniciar el deploy.\n',
            });
            return;
        }

        await sendContact();
    };

    const handleKeySound = (event) => {
        if (event.key === 'Backspace' || event.key === 'Delete') {
            reproducir(sonidoBorrar);
        } else if (
            event.key.length === 1 &&
            !event.ctrlKey &&
            !event.metaKey
        ) {
            reproducir(sonidoTecla);
        }
    };
    const handleContactChange = (field, value) => {
        setContactDraft((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (
            terminalState === TERMINAL_STATE.SENDING ||
            isOutputTyping) {
            return;
        }

        const value = prompt;
        setPrompt('');

        if (terminalState === TERMINAL_STATE.SELECTING_CV) {
            handleCvSelection(value);
            return;
        }

        if (terminalState === TERMINAL_STATE.WRITING) {
            handleWritingInput(value);
            return;
        }

        if (terminalState === TERMINAL_STATE.RESULT) {
            if (result?.success) {
                resetContact();
            } else if (value.trim().toLowerCase() === 'reintentar') {
                void sendContact();
            } else if (value.trim().toLowerCase() === 'cancelar') {
                cancelFlow();
                resetContact();
            } else {
                setContactStatus(
                    'Escribe \'reintentar\' para relanzar el deploy o \'cancelar\' para volver a la shell principal.\n',
                );
            }

            return;
        }

        executeCommand(value);
    };

    const filteredCommands = terminalState === TERMINAL_STATE.NORMAL
        ? availableCommands.filter(({name}) =>
            name.startsWith(prompt.trim().toLowerCase()),
        )
        : [];

    const showCommandSuggestions = Boolean(
        prompt.trim() && filteredCommands.length,
    );

    const selectCommand = (commandName) => {
        reproducir(sonidoAutocompletar);
        setPrompt(commandName);
        inputRef.current?.focus();
    };
    const handleQuickCommand = (commandName) => {
        if (isOutputTyping) {
            return;
        }
        if (!isTerminalMode) {
            setAppMode(APP_MODE.TERMINAL);
            setInteractionMode(INTERACTION_MODE.INTERACTIVE);
        }
        if (isCliMode) setPrompt('');
        executeCommand(commandName);
        inputRef.current?.focus();
    };

    const inputPlaceholder = {
        [TERMINAL_STATE.NORMAL]: "Ejecuta un comando o escribe 'help'...",
        [TERMINAL_STATE.WRITING]: writingStep < CONTACT_FIELDS.length
            ? `Ingresa tu ${CONTACT_FIELDS[writingStep].label.toLowerCase()} (o 'cancelar')...`
            : "Escribe 'enviar' o 'cancelar'...",
        [TERMINAL_STATE.SELECTING_CV]: "Ingresa 1, 2, 3 o 'cancelar'...",
        [TERMINAL_STATE.SENDING]: 'Desplegando mensaje...',
        [TERMINAL_STATE.RESULT]: result?.success
            ? 'Pulsa Enter para volver a la shell...'
            : "Escribe 'reintentar' o 'cancelar'...",
    }[terminalState];

    const activeMode = !isTerminalMode ? 'WELCOME' : interactionMode;
    const activeView = route.view === 'welcome' && isTerminalMode ? 'about' : route.view;
    const interactiveItems = getInteractiveItems(activeView);
    useEffect(() => {
        if (!pendingInteractiveScrollRef.current) return undefined;
        pendingInteractiveScrollRef.current = false;
        if (activeMode !== INTERACTION_MODE.INTERACTIVE) return undefined;

        const frame = window.requestAnimationFrame(() => {
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            interactiveDetailRef.current?.scrollIntoView({
                behavior: reduceMotion ? 'auto' : 'smooth',
                block: 'start',
            });
        });

        return () => window.cancelAnimationFrame(frame);
    }, [activeMode, route]);
    const selectedIndex = Math.min(route.params.itemIndex ?? 0, Math.max(0, interactiveItems.length - 1));
    const activeItem = interactiveItems[selectedIndex];
    const activeProjectSlug = activeView === 'projects'
        ? route.params.slug ?? activeItem?.slug
        : undefined;
    const activeProject = activeProjectSlug
        ? portfolioContent.projectDetails[activeProjectSlug]
        : null;
    const selectInteractiveItem = (index) => {
        const item = interactiveItems[index];
        if (!item) return;
        const params = {itemIndex: index};
        if (index !== selectedIndex) {
            reproducir(sonidoNavegar);
        }
        if (activeView === 'projects') params.slug = item.slug;
        navigateTo(activeView, route.command, params);
    };
    const moveSelection = (offset) => {
        const nextIndex = Math.min(
            Math.max(selectedIndex + offset, 0),
            interactiveItems.length - 1,
        );
        selectInteractiveItem(nextIndex);
    };

    const cliInput = (
        <form
            onSubmit={handleSubmit}
            className={`Terminal-input ${terminalState === TERMINAL_STATE.SENDING ? 'is-disabled' : ''}`}
        >
            <label className="prompt-user" htmlFor="Terminal-command">wilfredo@portfolio:~$</label>
            <input
                id="Terminal-command"
                type="text"
                value={prompt}
                ref={inputRef}
                placeholder={inputPlaceholder}
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={handleKeySound}
                autoComplete="off"
                disabled={terminalState === TERMINAL_STATE.SENDING || isOutputTyping}
                aria-label={terminalState === TERMINAL_STATE.NORMAL ? 'Escribe un comando' : 'Entrada de terminal'}
                aria-autocomplete="list"
                aria-expanded={showCommandSuggestions}
                aria-controls={showCommandSuggestions ? 'Terminal-command-suggestions' : undefined}
            />
            <button
                className="key-button key-button--accent Terminal-submit"
                type="submit"
                disabled={terminalState === TERMINAL_STATE.SENDING || isOutputTyping}
                aria-label="Enviar comando"
            >
                Enviar
            </button>
            {showCommandSuggestions && (
                <CommandSuggestions commands={filteredCommands} onSelect={selectCommand} />
            )}
        </form>
    );

    const terminalWelcome = (
        <TerminalWelcome
            mode={isBooting ? 'INITIALIZING' : appMode}
            sonido={sonido}
            onBootComplete={handleBootComplete}
        />
    );

    return (
        <div className={`Terminal-mode Terminal-mode--${activeMode.toLowerCase()}`}>
            {activeMode === 'WELCOME' && (
                <TerminalShell title={titulo}>
                    {terminalWelcome}
                </TerminalShell>
            )}

            {activeMode === 'INTERACTIVE' && (
                <div className="interactive-layout">
                    <TerminalShell title={titulo}>
                        <div className="interactive-terminal">
                            <p className="Terminal-typed-line Terminal-typed-command">
                                <span className="Terminal-prompt-symbol">$ </span>
                                ls {activeView}/
                                <span className="Terminal-cursor" aria-hidden="true" />
                            </p>
                            <div className="Terminal-selector-list" aria-label={`Elementos de ${activeView}`}>
                                {interactiveItems.map((item, index) => (
                                    <button
                                        className={`selector-item ${item.fileName ? 'selector-item--file' : ''} ${index === selectedIndex ? 'is-selected' : ''}`}
                                        type="button"
                                        key={item.id ?? item.slug ?? item.name ?? item.nombre ?? index}
                                        aria-current={index === selectedIndex ? 'true' : undefined}
                                        onClick={() => selectInteractiveItem(index)}
                                    >
                                        <span>{item.fileName ?? item.id ?? `0${index + 1}`}</span>
                                        {!item.fileName && (
                                            <strong>{item.title ?? item.label ?? item.name ?? item.nombre}</strong>
                                        )}
                                        <span aria-hidden="true">{index === selectedIndex ? '−' : '+'}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </TerminalShell>

                    <section className="control-panel interactive-detail" ref={interactiveDetailRef} aria-live="polite">
                        <div className="detail-heading">
                            <h2 className="panel-heading">
                                {String(selectedIndex + 1).padStart(2, '0')} · {activeView}
                            </h2>
                            <span>{activeItem?.fileName ?? activeItem?.id ?? activeItem?.slug ?? activeItem?.name ?? activeItem?.nombre}</span>
                        </div>
                        {isInteractiveMode && terminalState === TERMINAL_STATE.SELECTING_CV && (
                            <div className="Terminal-cv-selector" aria-label="Seleccionar currículum">
                                <p>Selecciona una descarga:</p>
                                {[
                                    {value: '1', label: 'CV (EN)'},
                                    {value: '2', label: 'CV (ES)'},
                                    {value: '3', label: 'Ambos CV'},
                                    {value: 'cancelar', label: 'Cancelar'},
                                ].map(({value, label}) => (
                                    <button
                                        className="key-button"
                                        key={value}
                                        type="button"
                                        onClick={() => handleCvSelection(value)}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        )}
                        {interactiveNotice && <p className="Terminal-command-notice" role="status">{interactiveNotice}</p>}
                        {activeView === 'help' && (
                            <HelpView
                                commands={availableCommands}
                                selectedCommand={activeItem}
                                onRunCommand={handleQuickCommand}
                            />
                        )}
                        {activeView === 'about' && (
                            <AboutView
                                content={portfolioContent}
                                selectedIndex={selectedIndex}
                                onNavigateToSkills={() => handleQuickCommand('skills')}
                                onNavigateToProjects={() => handleQuickCommand('projects')}
                            />
                        )}
                        {activeView === 'skills' && (
                            <SkillsView
                                skills={portfolioContent.skills}
                                selectedIndex={selectedIndex}
                                onNavigateToProjects={() => handleQuickCommand('projects')}
                            />
                        )}
                        {activeView === 'contact' && (
                            <ContactView socialLinks={socialLinks} selectedSocial={activeItem} />
                        )}
                        {activeView === 'escribeme' && (
                            <ContactFormView
                                contactDraft={contactDraft}
                                isSending={terminalState === TERMINAL_STATE.SENDING}
                                result={result}
                                onSubmit={handleContactSubmit}
                                onChange={handleContactChange}
                                onKeySound={handleKeySound}
                                onReset={resetContact}
                            />
                        )}
                        {activeView === 'projects' && activeProject && (
                            <ProjectDetailView
                                project={activeProject}
                                onBackToProjects={() => {
                                    reproducir(sonidoVolver);
                                    navigateTo('projects');
                                }}
                                onPrevious={() => moveSelection(-1)}
                                onNext={() => moveSelection(1)}
                                hasPrevious={selectedIndex > 0}
                                hasNext={selectedIndex < interactiveItems.length - 1}
                            />
                        )}
                        {(activeView === 'credits' || activeView === 'rm-rf') && (
                            <section className={`Command-output ${activeView === 'rm-rf' ? 'Command-output--warning' : ''}`}>
                                <h2>{activeView === 'credits' ? 'Créditos' : 'Simulación de operación crítica'}</h2>
                                <p>{activeItem?.description}</p>
                                <p>
                                    {activeView === 'credits'
                                        ? 'Librerías: React 19 · React DOM 19 · Vite 8. Arquitectura: componentes React y CSS. Atribución de diseño: TODO — no está documentada en el proyecto.'
                                        : 'Solo simulación. No se ejecutó ningún comando ni se modificó ningún archivo.'}
                                </p>
                            </section>
                        )}
                        {interactiveItems.length > 1 && activeView !== 'projects' && (
                            <div className="detail-pagination" aria-label="Navegar elementos">
                                <button type="button" onClick={() => moveSelection(-1)} disabled={selectedIndex === 0}>
                                    ← Anterior
                                </button>
                                <button
                                    type="button"
                                    onClick={() => moveSelection(1)}
                                    disabled={selectedIndex >= interactiveItems.length - 1}
                                >
                                    Siguiente →
                                </button>
                            </div>
                        )}
                    </section>
                </div>
            )}

            {activeMode === 'CLI' && (
                <div className="cli-layout">
                    <TerminalShell title={titulo} controls={cliInput}>
                        <TerminalHistory
                            key={historyEpoch}
                            history={history}
                            sonido={sonido}
                            onTypingChange={setIsOutputTyping}
                        />
                        {(terminalState === TERMINAL_STATE.WRITING || terminalState === TERMINAL_STATE.SENDING) && (
                            <p className="Terminal-contact-status" role="status" aria-live="polite">{contactStatus}</p>
                        )}
                        {terminalState === TERMINAL_STATE.RESULT && (
                            <p
                                className={`Terminal-contact-result ${result?.success ? 'is-success' : 'is-error'}`}
                                role={result?.success ? 'status' : 'alert'}
                                aria-live={result?.success ? 'polite' : 'assertive'}
                            >
                                {result?.message}
                                {contactStatus && <><br />{contactStatus}</>}
                            </p>
                        )}
                    </TerminalShell>
                    <aside className="command-dock control-panel" aria-label="Comandos disponibles">
                        <h2 className="panel-heading">COMANDOS · {availableCommands.length}</h2>
                        <div className="command-dock-list">
                            {availableCommands.map(({name, description}) => (
                                <button
                                    type="button"
                                    className="command-dock-item"
                                    key={name}
                                    onClick={() => handleQuickCommand(name)}
                                >
                                    <code>{name}</code>
                                    <span>{description}</span>
                                </button>
                            ))}
                        </div>
                    </aside>
                </div>
            )}

            <nav className="section-nav" aria-label="Secciones del portafolio">
                <div className="section-nav-actions">
                    {sectionCommands.map(({name, shortcut}) => (
                        <button
                            type="button"
                            className={`key-button section-nav-button ${activeMode === 'INTERACTIVE' && activeView === name ? 'is-active' : ''}`}
                            key={name}
                            onClick={() => handleQuickCommand(name)}
                        >
                            <span>{shortcut}</span>
                            <strong>{name}</strong>
                        </button>
                    ))}
                </div>
                <div className="section-nav-status">
                    <span><i aria-hidden="true" /> Online · ~/portfolio</span>
                    <span>UTF-8 · zsh · main*</span>
                </div>
            </nav>
        </div>
    );
}

export default Terminal;
