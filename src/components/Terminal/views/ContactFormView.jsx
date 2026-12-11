export default function ContactFormView({contactDraft, isSending, result, onSubmit, onChange, onKeySound, onReset,}) {
    return (
        <section className="Terminal-escribeme">
            <h2>Escríbeme</h2>

            <p>
                ¿Tienes una propuesta o quieres conversar sobre un proyecto?
                Envíame un mensaje.
            </p>

            <form onSubmit={onSubmit}>
                <div>
                    <label htmlFor="escribeme-name">Nombre</label>
                    <input
                        id="escribeme-name"
                        onKeyDown={onKeySound}
                        type="text"
                        value={contactDraft.name}
                        onChange={(event) =>
                            onChange('name', event.target.value)
                        }
                        required
                    />
                </div>

                <div>
                    <label htmlFor="escribeme-email">Email</label>
                    <input
                        id="escribeme-email"
                        onKeyDown={onKeySound}
                        type="email"
                        value={contactDraft.email}
                        onChange={(event) =>
                            onChange('email', event.target.value)
                        }
                        required
                    />
                </div>

                <div>
                    <label htmlFor="escribeme-subject">Asunto</label>
                    <input
                        id="escribeme-subject"
                        onKeyDown={onKeySound}
                        type="text"
                        value={contactDraft.subject}
                        onChange={(event) =>
                            onChange('subject', event.target.value)
                        }
                        required
                    />
                </div>

                <div>
                    <label htmlFor="escribeme-message">Mensaje</label>
                    <textarea
                        id="escribeme-message"
                        onKeyDown={onKeySound}
                        value={contactDraft.message}
                        onChange={(event) =>
                            onChange('message', event.target.value)
                        }
                        required
                    />
                </div>
                <button
                    type="submit"
                    disabled={isSending}
                >
                    {isSending ? 'Enviando...' : 'Enviar mensaje'}
                </button>

            </form>

            {result && (
                <div
                    className={
                        result.success
                            ? 'terminal-result terminal-result--success'
                            : 'terminal-result terminal-result--error'
                    }
                    role={result.success ? 'status' : 'alert'}
                >
                    <p>{result.message}</p>
                </div>
            )}

            {result?.success && (
                <button type="button" onClick={onReset}>
                    Enviar otro mensaje
                </button>
            )}
        </section>
    );
}
