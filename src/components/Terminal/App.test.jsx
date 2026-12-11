import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Terminal from './Terminal.jsx'

vi.mock('./sonido.js', () => ({
    sonidoClear: vi.fn(),
}))

describe('Componente Terminal', () => {
    it('se renderiza correctamente con el título por defecto', () => {
        render(<Terminal sonido={false} />)
        const titulo = screen.getByText(/wilfredo@portfolio — terminal/i)
        expect(titulo).toBeDefined()
    })

    it('activa el menú de selección de CV al ejecutar download-cv', async () => {
        render(<Terminal sonido={false} />);
        const input = await screen.findByRole('textbox');

        fireEvent.change(input, { target: { value: 'download-cv' } });
        fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

        const inputSeleccion = screen.getByPlaceholderText(/Selecciona 1, 2, 3 o cancelar…/i);
        expect(inputSeleccion).toBeDefined();
    });

    it('muestra error cuando se escribe un comando desconocido', async () => {
        render(<Terminal sonido={false} />);
        const input = await screen.findByRole('textbox');

        fireEvent.change(input, { target: { value: 'comando-falso' } });
        fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

        const mensajeError = screen.getByText(/comando no reconocido: comando-falso/i);
        expect(mensajeError).toBeDefined();
    });

})
