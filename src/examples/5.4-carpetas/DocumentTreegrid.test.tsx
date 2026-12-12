import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, expect, it } from 'vitest'
import { DocumentTreegrid } from './DocumentTreegrid'

describe('Carpetas: treegrid con filas jerárquicas desplegables', () => {
  describe('con la barrera', () => {
    it('expone una tabla plana sin rol treegrid, ni niveles, ni estado desplegable', () => {
      const { container } = render(<DocumentTreegrid fixed={false} />)

      const table = screen.getByRole('table', {
        name: 'Documentos del proyecto',
      })
      expect(screen.queryByRole('treegrid')).not.toBeInTheDocument()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()

      const rows = within(table).getAllByRole('row')
      expect(rows[1]).not.toHaveAttribute('aria-level')
      expect(rows[1]).not.toHaveAttribute('aria-expanded')
      expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(0)
    })

    it('abre una carpeta y su subcarpeta solo con clic de ratón', async () => {
      const user = userEvent.setup()
      render(<DocumentTreegrid fixed={false} />)

      expect(
        screen.queryByText('Bocetos de portada.fig'),
      ).not.toBeInTheDocument()

      const designRow = screen.getByRole('row', { name: /Diseño/ })
      const caret = within(designRow).getByText('▸')
      await user.click(caret)

      expect(screen.getByText('Bocetos de portada.fig')).toBeInTheDocument()
      const componentsRow = screen.getByRole('row', { name: /Componentes/ })
      expect(componentsRow).toHaveClass('treegrid-site__row--level-2')
    })
  })

  describe('con el arreglo', () => {
    it('expone el rol treegrid, su nombre, descripción y una única parada de Tab', () => {
      render(<DocumentTreegrid fixed />)

      const treegrid = screen.getByRole('treegrid', {
        name: 'Documentos del proyecto',
      })
      expect(treegrid).toHaveAccessibleDescription(/flechas arriba y abajo/i)
      expect(screen.getByRole('status')).toBeInTheDocument()

      const tabStops = treegrid.querySelectorAll('[tabindex="0"]')
      expect(tabStops).toHaveLength(1)
    })

    it('expone niveles, clases jerárquicas, posiciones y aria-expanded solo en filas con hijos', () => {
      render(<DocumentTreegrid fixed />)

      const invRow = screen.getByRole('row', { name: /Investigación/ })
      expect(invRow).toHaveAttribute('aria-level', '1')
      expect(invRow).toHaveAttribute('aria-posinset', '1')
      expect(invRow).toHaveAttribute('aria-setsize', '3')
      expect(invRow).toHaveAttribute('aria-expanded', 'true')
      expect(invRow).toHaveClass('treegrid-site__row--level-1')

      const leafRow = screen.getByRole('row', {
        name: /Entrevistas a vecinos\.pdf/,
      })
      expect(leafRow).toHaveAttribute('aria-level', '2')
      expect(leafRow).toHaveAttribute('aria-posinset', '1')
      expect(leafRow).toHaveAttribute('aria-setsize', '2')
      expect(leafRow).not.toHaveAttribute('aria-expanded')
      expect(leafRow).toHaveClass('treegrid-site__row--level-2')

      const designRow = screen.getByRole('row', { name: /Diseño/ })
      expect(designRow).toHaveAttribute('aria-expanded', 'false')
    })

    it('navega con Tab, flechas, Enter, Espacio, Inicio y Fin y anuncia los cambios en la región viva', async () => {
      const user = userEvent.setup()
      render(<DocumentTreegrid fixed />)

      const invRow = screen.getByRole('row', { name: /Investigación/ })
      const designRow = screen.getByRole('row', { name: /Diseño/ })
      const status = screen.getByRole('status')

      within(screen.getByRole('navigation', { name: 'Principal' }))
        .getByRole('link', { name: 'Equipo' })
        .focus()
      await user.tab()
      expect(invRow).toHaveFocus()

      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
      expect(designRow).toHaveFocus()

      // ArrowRight sobre carpeta plegada la despliega y actualiza la región viva.
      await user.keyboard('{ArrowRight}')
      expect(designRow).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByText('Bocetos de portada.fig')).toBeInTheDocument()
      expect(status).toHaveTextContent(
        'Carpeta «Diseño» desplegada: 2 elementos.',
      )

      // ArrowRight sobre carpeta ya desplegada entra en la primera celda; otro ArrowRight pasa a la segunda.
      await user.keyboard('{ArrowRight}')
      expect(
        within(designRow).getByRole('rowheader', { name: 'Diseño' }),
      ).toHaveFocus()

      await user.keyboard('{ArrowRight}')
      expect(
        within(designRow).getByRole('gridcell', { name: 'Carpeta' }),
      ).toHaveFocus()

      // ArrowLeft vuelve a la primera celda, vuelve a la fila y pliega la carpeta.
      await user.keyboard('{ArrowLeft}{ArrowLeft}')
      expect(designRow).toHaveFocus()
      await user.keyboard('{ArrowLeft}')
      expect(designRow).toHaveAttribute('aria-expanded', 'false')
      expect(status).toHaveTextContent('Carpeta «Diseño» plegada.')

      // Enter abre Diseño; bajamos a Componentes (nivel 2), lo abrimos con Espacio y bajamos al nivel 3.
      await user.keyboard('{Enter}')
      expect(designRow).toHaveAttribute('aria-expanded', 'true')

      const componentsRow = screen.getByRole('row', { name: /Componentes/ })
      expect(componentsRow).toHaveClass('treegrid-site__row--level-2')
      await user.keyboard('{ArrowDown}{ArrowDown}')
      expect(componentsRow).toHaveFocus()

      await user.keyboard(' ')
      expect(componentsRow).toHaveAttribute('aria-expanded', 'true')
      const buttonsRow = screen.getByRole('row', {
        name: /Botones y foco\.fig/,
      })
      expect(buttonsRow).toHaveAttribute('aria-level', '3')
      expect(buttonsRow).toHaveClass('treegrid-site__row--level-3')

      await user.keyboard('{ArrowDown}')
      expect(buttonsRow).toHaveFocus()

      // ArrowLeft en fila hija vuelve a su fila padre.
      await user.keyboard('{ArrowLeft}')
      expect(componentsRow).toHaveFocus()

      // Home y End entre filas, y Ctrl+Home / Ctrl+End.
      await user.keyboard('{End}')
      expect(screen.getByRole('row', { name: /Entrega/ })).toHaveFocus()
      await user.keyboard('{Home}')
      expect(invRow).toHaveFocus()
      await user.keyboard('{Control>}{End}{/Control}')
      expect(screen.getByRole('row', { name: /Entrega/ })).toHaveFocus()
      await user.keyboard('{Control>}{Home}{/Control}')
      expect(invRow).toHaveFocus()
    })

    it('al pulsar con ratón sobre una carpeta alterna su estado y mantiene el foco en la fila', async () => {
      const user = userEvent.setup()
      render(<DocumentTreegrid fixed />)

      const designRow = screen.getByRole('row', { name: /Diseño/ })
      const designHeader = within(designRow).getByRole('rowheader', {
        name: 'Diseño',
      })
      await user.click(designHeader)

      expect(designRow).toHaveAttribute('aria-expanded', 'true')
      expect(designRow).toHaveFocus()
      expect(screen.getByRole('status')).toHaveTextContent(
        'Carpeta «Diseño» desplegada: 2 elementos.',
      )
    })

    it('no tiene violaciones detectables por axe-core en estado inicial ni desplegado', async () => {
      const user = userEvent.setup()
      const { container } = render(<DocumentTreegrid fixed />)

      expect(await axe(container)).toHaveNoViolations()

      within(screen.getByRole('navigation', { name: 'Principal' }))
        .getByRole('link', { name: 'Equipo' })
        .focus()
      await user.tab()
      await user.keyboard(
        '{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}{ArrowDown}{ArrowDown}{ArrowRight}',
      )

      expect(
        screen.getByRole('row', { name: /Botones y foco\.fig/ }),
      ).toBeInTheDocument()
      expect(await axe(container)).toHaveNoViolations()
    })
  })
})
