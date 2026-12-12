import { describe, expect, it } from 'vitest'
import { nextTreegridAction, type VisibleTreeRow } from './treegridKeys'

const rows: VisibleTreeRow[] = [
  { id: 'inv', parentId: null, hasChildren: true, expanded: true },
  { id: 'entrevistas', parentId: 'inv', hasChildren: false, expanded: false },
  { id: 'diseno', parentId: null, hasChildren: true, expanded: false },
  { id: 'entrega', parentId: null, hasChildren: true, expanded: false },
]

describe('nextTreegridAction', () => {
  it('mueve el foco entre filas visibles con ArrowDown y ArrowUp conservando la columna', () => {
    expect(
      nextTreegridAction(
        'ArrowDown',
        false,
        { rowId: 'inv', column: null },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'entrevistas', column: null } })

    expect(
      nextTreegridAction(
        'ArrowUp',
        false,
        { rowId: 'entrevistas', column: 2 },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: 2 } })
  })

  it('se detiene en la primera y la última fila visible', () => {
    expect(
      nextTreegridAction(
        'ArrowUp',
        false,
        { rowId: 'inv', column: null },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: null } })

    expect(
      nextTreegridAction(
        'ArrowDown',
        false,
        { rowId: 'entrega', column: 1 },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'entrega', column: 1 } })
  })

  it('despliega una fila plegada con ArrowRight y luego entra en las celdas', () => {
    expect(
      nextTreegridAction(
        'ArrowRight',
        false,
        { rowId: 'diseno', column: null },
        rows,
        4,
      ),
    ).toEqual({ type: 'expand', rowId: 'diseno' })

    expect(
      nextTreegridAction(
        'ArrowRight',
        false,
        { rowId: 'inv', column: null },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: 0 } })

    expect(
      nextTreegridAction(
        'ArrowRight',
        false,
        { rowId: 'inv', column: 0 },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: 1 } })
  })

  it('retrocede por celdas, vuelve a la fila, pliega o sube al padre con ArrowLeft', () => {
    expect(
      nextTreegridAction(
        'ArrowLeft',
        false,
        { rowId: 'inv', column: 2 },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: 1 } })

    expect(
      nextTreegridAction(
        'ArrowLeft',
        false,
        { rowId: 'inv', column: 0 },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: null } })

    expect(
      nextTreegridAction(
        'ArrowLeft',
        false,
        { rowId: 'inv', column: null },
        rows,
        4,
      ),
    ).toEqual({ type: 'collapse', rowId: 'inv' })

    expect(
      nextTreegridAction(
        'ArrowLeft',
        false,
        { rowId: 'entrevistas', column: null },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: null } })
  })

  it('alterna filas padre con Enter o Espacio y gestiona Home y End', () => {
    expect(
      nextTreegridAction(
        'Enter',
        false,
        { rowId: 'diseno', column: null },
        rows,
        4,
      ),
    ).toEqual({ type: 'toggle', rowId: 'diseno' })

    expect(
      nextTreegridAction(' ', false, { rowId: 'diseno', column: 0 }, rows, 4),
    ).toEqual({ type: 'toggle', rowId: 'diseno' })

    expect(
      nextTreegridAction(
        'Enter',
        false,
        { rowId: 'entrevistas', column: null },
        rows,
        4,
      ),
    ).toBeNull()

    expect(
      nextTreegridAction('End', false, { rowId: 'inv', column: 1 }, rows, 4),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: 3 } })

    expect(
      nextTreegridAction(
        'Home',
        true,
        { rowId: 'entrega', column: 2 },
        rows,
        4,
      ),
    ).toEqual({ type: 'focus', target: { rowId: 'inv', column: 0 } })

    expect(
      nextTreegridAction('End', false, { rowId: 'inv', column: null }, rows, 4),
    ).toEqual({ type: 'focus', target: { rowId: 'entrega', column: null } })
  })

  it('ignora teclas ajenas al treegrid', () => {
    expect(
      nextTreegridAction('Tab', false, { rowId: 'inv', column: null }, rows, 4),
    ).toBeNull()
  })
})
