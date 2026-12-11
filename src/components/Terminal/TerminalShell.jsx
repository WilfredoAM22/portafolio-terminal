import {useEffect, useRef} from 'react';

export default function TerminalShell({title, children, controls, className = ''}) {
    const outputRef = useRef(null);

    useEffect(() => {
        const output = outputRef.current;
        if (!output) return undefined;

        const observer = new MutationObserver(() => {
            output.scrollTop = output.scrollHeight;
        });
        observer.observe(output, {childList: true, characterData: true, subtree: true});
        output.scrollTop = output.scrollHeight;

        return () => observer.disconnect();
    }, []);

    return (
        <section className={`Terminal-container ${className}`} aria-label="Terminal del portafolio">
            <div className="Terminal-header">
                <span className="Terminal-header-label">DISPLAY 01 · WILFREDO@PORTFOLIO</span>
                <h2>{title || 'wilfredo@portfolio — terminal'}</h2>
                <span className="Terminal-session-meta">zsh · 128 × 36</span>
            </div>
            <div className="Terminal-screen">
                <div
                    className="Terminal-output"
                    ref={outputRef}
                    aria-live="polite"
                    aria-relevant="additions text"
                    aria-atomic="false"
                >
                    {children}
                </div>
                {controls && <div className="Terminal-input-area">{controls}</div>}
            </div>
        </section>
    );
}
