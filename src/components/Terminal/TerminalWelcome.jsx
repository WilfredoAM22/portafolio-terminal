import {memo, useEffect, useCallback, useMemo, useRef, useState} from 'react';
import {sonidoBootPaso, sonidoEnter, sonidoError, sonidoTecla} from './sonido.js';
import {portfolioContent} from '../../data/portfolioContent.js';
import {bootSequence} from '../../data/terminalLines.js';


const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function prefersReducedMotion() {
    return (typeof window !== 'undefined' && window.matchMedia?.(reducedMotionQuery)?.matches) ?? false;
}

export const LineaCompleta = memo(function LineaCompleta({linea}) {
    if (linea.tipo === 'comando') {
        return (
            <p className="Terminal-typed-line Terminal-typed-command">
                <span className="Terminal-prompt-symbol">$ </span>{linea.texto}</p>
        );
    }

    return (
        <>
            <p className={`Terminal-typed-line ${linea.error ? 'Terminal-error-line' : ''} ${linea.variant === 'warning' ? 'Terminal-warning-line' : ''}`}>
                {linea.texto}
            </p>
            {linea.links?.length > 0 && (
                <ul className="Terminal-contact-socials Terminal-contact-socials--cli" aria-label="Perfiles de contacto">
                    {linea.links.map(({nombre, url}) => (
                        <li key={nombre}>
                            <a href={url} target="_blank" rel="noopener noreferrer">
                                {nombre} ↗
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
});

export function LineaEscribiendo({linea, sonido = false, sonidoFinal = 'enter', onComplete,}) {
    const [characterCount, setCharacterCount] = useState(0);
    const characters = useMemo(() => Array.from(linea.texto), [linea.texto]);

    useEffect(() => {
        if (characterCount >= characters.length) {
            const timer = window.setTimeout(() => {
                if (linea.tipo === 'comando' && sonido && sonidoFinal) {
                    if (sonidoFinal === 'error') {
                        sonidoError();
                    } else {
                        sonidoEnter();
                    }
                }
                onComplete?.();
            }, 0);
            return () => window.clearTimeout(timer);
        }
        const reducedMotion = prefersReducedMotion();
        const delay = reducedMotion ? 0 : 55;
        const timer = window.setTimeout(() => {
            const nextCharacter = characters[characterCount];
            setCharacterCount((count) => reducedMotion ? characters.length : count + 1);
            if (sonido && !reducedMotion && !/\s/u.test(nextCharacter)) {
                sonidoTecla();
            }
        }, delay);
        return () => window.clearTimeout(timer);
    }, [characterCount, characters, linea, onComplete, sonido, sonidoFinal]);

    return (
        <p className={`Terminal-typed-line ${linea.tipo === 'comando' ? 'Terminal-typed-command' : ''} ${linea.error ? 'Terminal-error-line' : ''} ${linea.variant === 'warning' ? 'Terminal-warning-line' : ''}`}>
            {linea.tipo === 'comando' && <span className="Terminal-prompt-symbol">$ </span>}
            {characters.slice(0, characterCount).join('')}
            <span className="Terminal-cursor" aria-hidden="true"/>
        </p>
    );
}

export function RespuestaApareciendo({linea, sonido = false, onComplete}) {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const delay = prefersReducedMotion() ? 0 : (linea.error ? 420 : 300);
        const timer = window.setTimeout(() => setReady(true), delay);

        return () => window.clearTimeout(timer);
    }, [linea.error]);

    return ready
        ? <LineaEscribiendo linea={linea} sonido={sonido} sonidoFinal={null} onComplete={onComplete}/>
        : <p className="Terminal-typed-line"><span className="Terminal-cursor" aria-hidden="true"/></p>;
}


export default function TerminalWelcome({mode = 'INITIALIZING', sonido = false, onBootComplete}) {
    const isInitializing = mode === 'INITIALIZING';
    const completionNotified = useRef(false);

    const [visibleBootSteps, setVisibleBootSteps] = useState(() =>
        prefersReducedMotion() ? bootSequence.length : 0);

    const finishBoot = useCallback(() => {
        if (completionNotified.current) return;
        completionNotified.current = true;
        onBootComplete?.();
    }, [onBootComplete]);

    useEffect(() => {
        if (!isInitializing) return;

        if (visibleBootSteps >= bootSequence.length) {
            const endTimer = window.setTimeout(finishBoot, 350);
            return () => window.clearTimeout(endTimer);
        }

        const stepTimer = window.setTimeout(() => {
            if (sonido && !prefersReducedMotion()) {
                sonidoBootPaso(visibleBootSteps, visibleBootSteps === bootSequence.length - 1);
            }
            setVisibleBootSteps((prev) => prev + 1);
        }, 340);

        return () => window.clearTimeout(stepTimer);
    }, [isInitializing, visibleBootSteps, finishBoot, sonido]);

    const {whoami, skillTags} = portfolioContent;

    return (
        <>
            {isInitializing ? (
                <div className="welcome-boot">
                    <p className="Terminal-typed-line">
                        <span className="prompt-user">wilfredo@portfolio:~$</span>{' '}
                        <span className="prompt-cmd">./welcome.sh</span>
                    </p>

                    <ul className="boot-list">
                        {bootSequence.slice(0, visibleBootSteps).map((step, index) => (
                            <li key={step.id || index} className="boot-item">
                                <span className={`boot-status boot-status--${step.variant}`}>
                                    {step.status || '[ok]'}
                                </span>{' '}
                                {step.label}
                            </li>
                        ))}
                    </ul>
                </div>
            ) : (
                <div className="welcome-panel">
                    <p className="Terminal-typed-line Terminal-typed-command">
                        <span className="Terminal-prompt-symbol">$ </span>./welcome.sh · sesión iniciada
                    </p>
                    <h1 className="welcome-greeting">{whoami.greeting}</h1>
                    <p className="welcome-tagline">{whoami.summary}</p>

                    <div className="welcome-command-block">
                        <p className="Terminal-typed-line Terminal-typed-command">
                            <span className="Terminal-prompt-symbol">$ </span>whoami
                        </p>
                        <p className="welcome-summary">Wilfredo Alexis Mariano</p>
                        <p className="welcome-summary">{whoami.subtitle}</p>
                    </div>

                    <div className="welcome-command-block">
                        <p className="Terminal-typed-line Terminal-typed-command">
                            <span className="Terminal-prompt-symbol">$ </span>skills
                        </p>
                        <div className="skills-list">
                            {skillTags.map((skill) => (
                                <span key={skill} className="skill-chip">{skill}</span>
                            ))}
                        </div>
                    </div>

                    <p className="welcome-prompt">
                        wilfredo@portfolio:~$ <span className="Terminal-cursor" aria-hidden="true" />
                    </p>
                </div>
            )}
        </>
    );
}