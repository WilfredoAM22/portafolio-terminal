import { test, expect } from '@playwright/test';

test.describe('Pruebas de mi Portafolio', () => {

  test('La página principal carga correctamente', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('soy').first()).toBeVisible();
  });

  const comandos = [
    { comando: 'help', esperado: /comandos disponibles/i },
    { comando: 'commands', esperado: /comandos disponibles/i },
    { comando: 'about', esperado: /desarrollador/i },
    { comando: 'skills', esperado: /habilidades|tecnologías/i },
    { comando: 'projects', esperado: /proyectos/i },
    { comando: 'contact', esperado: /Desplazando/i },
    { comando: 'resume', esperado: /currículum|curriculum|resume|cv/i },
    { comando: 'download-cv', esperado: /selecciona|descargarn|download/i },
    { comando: 'clear', esperado: null }
  ];

  for (const { comando, esperado } of comandos) {
    test(`Interacción con el comando "${comando}"`, async ({ page }) => {
      await page.goto('/');
      const terminalInput = page.getByRole('textbox');

      await terminalInput.fill(comando);
      await terminalInput.press('Enter');

      if (comando === 'clear') {
        await expect(page.getByText('Welcome to my terminal!')).toBeHidden();
      } else {
        await expect(page.getByText(esperado).first()).toBeVisible();
      }
    });
  }

  test('Evitar errores en la consola del navegador', async ({ page }) => {
    const errores = [];
    page.on('pageerror', err => errores.push(err.message));

    await page.goto('/');
    expect(errores).toEqual([]);
  });

});
