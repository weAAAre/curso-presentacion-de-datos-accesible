export interface TreegridFocus {
  rowId: string
  /** `null` indica foco en la fila (`<tr>`); `0..N-1` indica foco en una celda. */
  column: number | null
}

export interface VisibleTreeRow {
  id: string
  parentId: string | null
  hasChildren: boolean
  expanded: boolean
}

export type TreegridAction =
  | { type: 'focus'; target: TreegridFocus }
  | { type: 'expand'; rowId: string }
  | { type: 'collapse'; rowId: string }
  | { type: 'toggle'; rowId: string }

/**
 * Calcula la siguiente acción de foco o plegado en un treegrid siguiendo el
 * patrón WAI-ARIA APG (foco en fila y en celdas). Devuelve `null` si la tecla
 * no corresponde al treegrid.
 */
export function nextTreegridAction(
  key: string,
  ctrlOrMeta: boolean,
  current: TreegridFocus,
  visibleRows: VisibleTreeRow[],
  columnCount: number,
): TreegridAction | null {
  const rowIndex = visibleRows.findIndex((row) => row.id === current.rowId)
  if (rowIndex < 0) return null
  const row = visibleRows[rowIndex]

  switch (key) {
    case 'ArrowDown': {
      const nextRow =
        visibleRows[Math.min(rowIndex + 1, visibleRows.length - 1)]
      return {
        type: 'focus',
        target: { rowId: nextRow.id, column: current.column },
      }
    }
    case 'ArrowUp': {
      const prevRow = visibleRows[Math.max(rowIndex - 1, 0)]
      return {
        type: 'focus',
        target: { rowId: prevRow.id, column: current.column },
      }
    }
    case 'ArrowRight': {
      if (current.column === null) {
        if (row.hasChildren && !row.expanded) {
          return { type: 'expand', rowId: row.id }
        }
        return { type: 'focus', target: { rowId: row.id, column: 0 } }
      }
      const nextColumn = Math.min(current.column + 1, columnCount - 1)
      return {
        type: 'focus',
        target: { rowId: row.id, column: nextColumn },
      }
    }
    case 'ArrowLeft': {
      if (current.column !== null) {
        if (current.column > 0) {
          return {
            type: 'focus',
            target: { rowId: row.id, column: current.column - 1 },
          }
        }
        return { type: 'focus', target: { rowId: row.id, column: null } }
      }
      if (row.hasChildren && row.expanded) {
        return { type: 'collapse', rowId: row.id }
      }
      if (row.parentId) {
        return { type: 'focus', target: { rowId: row.parentId, column: null } }
      }
      return { type: 'focus', target: current }
    }
    case 'Enter':
    case ' ': {
      if (
        row.hasChildren &&
        (current.column === null || current.column === 0)
      ) {
        return { type: 'toggle', rowId: row.id }
      }
      return null
    }
    case 'Home': {
      if (ctrlOrMeta) {
        return {
          type: 'focus',
          target: {
            rowId: visibleRows[0].id,
            column: current.column === null ? null : 0,
          },
        }
      }
      if (current.column === null) {
        return {
          type: 'focus',
          target: { rowId: visibleRows[0].id, column: null },
        }
      }
      return { type: 'focus', target: { rowId: row.id, column: 0 } }
    }
    case 'End': {
      const lastRow = visibleRows[visibleRows.length - 1]
      if (ctrlOrMeta) {
        return {
          type: 'focus',
          target: {
            rowId: lastRow.id,
            column: current.column === null ? null : columnCount - 1,
          },
        }
      }
      if (current.column === null) {
        return {
          type: 'focus',
          target: { rowId: lastRow.id, column: null },
        }
      }
      return {
        type: 'focus',
        target: { rowId: row.id, column: columnCount - 1 },
      }
    }
    default:
      return null
  }
}
