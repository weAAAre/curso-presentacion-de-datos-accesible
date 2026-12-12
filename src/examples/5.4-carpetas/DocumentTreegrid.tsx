import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import type { ExamplePageProps } from '../types'
import {
  BrumaExtras,
  BrumaFooter,
  BrumaLogo,
  BrumaSummary,
  BrumaUser,
} from './BrumaSite'
import './document-treegrid.css'
import {
  nextTreegridAction,
  type TreegridFocus,
  type VisibleTreeRow,
} from './treegridKeys'

interface TreeNode {
  id: string
  name: string
  kind: string
  owner: string
  updated: string
  children?: TreeNode[]
}

interface FlattenedRow extends VisibleTreeRow {
  name: string
  kind: string
  owner: string
  updated: string
  level: number
  posinset: number
  setsize: number
  childCount: number
}

const projectTree: TreeNode[] = [
  {
    id: 'investigacion',
    name: 'Investigación',
    kind: 'Carpeta',
    owner: 'Elena Morales',
    updated: 'Hoy, 09:30',
    children: [
      {
        id: 'entrevistas',
        name: 'Entrevistas a vecinos.pdf',
        kind: 'PDF',
        owner: 'Elena Morales',
        updated: 'Ayer',
      },
      {
        id: 'hallazgos',
        name: 'Resumen de hallazgos.md',
        kind: 'Documento',
        owner: 'Andrés Ruiz',
        updated: '10 dic',
      },
    ],
  },
  {
    id: 'diseno',
    name: 'Diseño',
    kind: 'Carpeta',
    owner: 'Lucía Gómez',
    updated: 'Hoy, 10:15',
    children: [
      {
        id: 'bocetos',
        name: 'Bocetos de portada.fig',
        kind: 'Diseño',
        owner: 'Lucía Gómez',
        updated: '9 dic',
      },
      {
        id: 'componentes',
        name: 'Componentes',
        kind: 'Subcarpeta',
        owner: 'Lucía Gómez',
        updated: '8 dic',
        children: [
          {
            id: 'botones-foco',
            name: 'Botones y foco.fig',
            kind: 'Diseño',
            owner: 'Lucía Gómez',
            updated: '8 dic',
          },
          {
            id: 'tablas-filtros',
            name: 'Tablas y filtros.fig',
            kind: 'Diseño',
            owner: 'Andrés Ruiz',
            updated: '7 dic',
          },
        ],
      },
    ],
  },
  {
    id: 'entrega',
    name: 'Entrega',
    kind: 'Carpeta',
    owner: 'Andrés Ruiz',
    updated: '6 dic',
    children: [
      {
        id: 'verificacion',
        name: 'Lista de verificación.md',
        kind: 'Documento',
        owner: 'Andrés Ruiz',
        updated: '6 dic',
      },
    ],
  },
]

const columnCount = 4

function countAllNodes(nodes: TreeNode[]): number {
  return nodes.reduce(
    (sum, node) => sum + 1 + (node.children ? countAllNodes(node.children) : 0),
    0,
  )
}

const totalNodeCount = countAllNodes(projectTree)

function flattenVisibleRows(
  nodes: TreeNode[],
  expandedIds: Set<string>,
  level = 1,
  parentId: string | null = null,
): FlattenedRow[] {
  const result: FlattenedRow[] = []
  const setsize = nodes.length

  nodes.forEach((node, index) => {
    const childCount = node.children?.length ?? 0
    const hasChildren = childCount > 0
    const expanded = hasChildren && expandedIds.has(node.id)

    result.push({
      id: node.id,
      name: node.name,
      kind: node.kind,
      owner: node.owner,
      updated: node.updated,
      parentId,
      hasChildren,
      expanded,
      level,
      posinset: index + 1,
      setsize,
      childCount,
    })

    if (expanded && node.children) {
      result.push(
        ...flattenVisibleRows(node.children, expandedIds, level + 1, node.id),
      )
    }
  })

  return result
}

function NodeGlyph({
  hasChildren,
  level,
}: {
  hasChildren: boolean
  level: number
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 20 20"
      className={`treegrid-site__glyph${
        hasChildren
          ? level > 1
            ? ' treegrid-site__glyph--subfolder'
            : ' treegrid-site__glyph--folder'
          : ' treegrid-site__glyph--file'
      }`}
    >
      {hasChildren ? (
        <path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h3.6l1.7 2H16a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5Z" />
      ) : (
        <>
          <path d="M5 2.5h6.5L15 6v11.5H5Z" />
          <path d="M11.5 2.5V6H15M7.5 10h5M7.5 13h4" />
        </>
      )}
    </svg>
  )
}

/**
 * Documentos del proyecto: árbol en cuadrícula (treegrid) con filas
 * jerárquicas plegables, navegación con teclado y región viva de estado.
 */
export function DocumentTreegrid({ fixed }: ExamplePageProps) {
  const id = useId()
  const helpId = `${id}-help`
  const mainHref = `#${id}-main`
  const tableRef = useRef<HTMLTableElement>(null)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(['investigacion']),
  )
  const [active, setActive] = useState<TreegridFocus>({
    rowId: 'investigacion',
    column: null,
  })
  const [statusMessage, setStatusMessage] = useState('')
  const pendingFocus = useRef<TreegridFocus | undefined>(undefined)

  const visibleRows = flattenVisibleRows(projectTree, expandedIds)

  const focusTarget = ({ rowId, column }: TreegridFocus) => {
    const selector =
      column === null
        ? `tr[data-row-id="${rowId}"]`
        : `[data-row-id="${rowId}"][data-col="${column}"]`
    tableRef.current?.querySelector<HTMLElement>(selector)?.focus()
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: enfoca tras actualizar filas visibles
  useEffect(() => {
    if (!fixed) return
    const target = pendingFocus.current
    pendingFocus.current = undefined
    if (target) focusTarget(target)
  }, [expandedIds, fixed])

  const setFolderExpanded = (row: FlattenedRow, expand: boolean) => {
    if (!row.hasChildren) return
    setExpandedIds((current) => {
      const next = new Set(current)
      if (expand) next.add(row.id)
      else next.delete(row.id)
      return next
    })
    if (fixed) {
      setStatusMessage(
        expand
          ? `Carpeta «${row.name}» desplegada: ${row.childCount} ${
              row.childCount === 1 ? 'elemento' : 'elementos'
            }.`
          : `Carpeta «${row.name}» plegada.`,
      )
      const target: TreegridFocus = { rowId: row.id, column: null }
      pendingFocus.current = target
      setActive(target)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    if (!fixed) return
    const targetElement = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-row-id]',
    )
    if (!targetElement?.dataset.rowId) return

    const colAttr = targetElement.dataset.col
    const current: TreegridFocus = {
      rowId: targetElement.dataset.rowId,
      column: colAttr === undefined ? null : Number(colAttr),
    }

    const action = nextTreegridAction(
      event.key,
      event.ctrlKey || event.metaKey,
      current,
      visibleRows,
      columnCount,
    )
    if (!action) return

    event.preventDefault()

    if (action.type === 'focus') {
      setActive(action.target)
      focusTarget(action.target)
      return
    }

    const row = visibleRows.find((item) => item.id === action.rowId)
    if (!row) return

    if (action.type === 'expand') setFolderExpanded(row, true)
    else if (action.type === 'collapse') setFolderExpanded(row, false)
    else if (action.type === 'toggle') setFolderExpanded(row, !row.expanded)
  }

  const cellProps = (rowId: string, col: number, isHeader = false) =>
    fixed
      ? {
          role: isHeader ? undefined : ('gridcell' as const),
          tabIndex: active.rowId === rowId && active.column === col ? 0 : -1,
          'data-row-id': rowId,
          'data-col': col,
          onFocus: () => setActive({ rowId, column: col }),
        }
      : {}

  return (
    <div className={`treegrid-site${fixed ? '' : ' treegrid-site--barrier'}`}>
      <header className="treegrid-site__header">
        <p className="treegrid-site__brand">
          <BrumaLogo />
          Estudio Bruma
        </p>
        <nav aria-label="Principal" className="treegrid-site__nav">
          <a href={mainHref}>Proyectos</a>
          <a href={mainHref} aria-current="page">
            Documentos
          </a>
          <a href={mainHref}>Equipo</a>
        </nav>
        <BrumaUser />
      </header>
      <main id={`${id}-main`} className="treegrid-site__main">
        <div className="treegrid-site__top">
          <div>
            <p className="treegrid-site__crumbs">
              Proyectos › Ayuntamiento de Ribera › Web municipal
            </p>
            <h1>Proyecto «Web municipal»</h1>
            <p id={helpId} className="treegrid-site__intro" data-fix="keyboard">
              {fixed
                ? 'Usa las flechas arriba y abajo para cambiar de fila, derecha para desplegar o entrar en las celdas, e izquierda para plegar o subir de nivel.'
                : 'Repositorio compartido con las carpetas y archivos de cada fase del proyecto.'}
            </p>
          </div>
          <p className="treegrid-site__contract">
            <span>Espacio cliente</span>
            <span className="bruma-site__mono">Contrato 2026-WEB</span>
          </p>
        </div>
        <BrumaSummary
          totalCount={totalNodeCount}
          visibleCount={visibleRows.length}
        />
        <p
          className="treegrid-site__status"
          data-fix="status"
          role={fixed ? 'status' : undefined}
        >
          {fixed ? statusMessage : ''}
        </p>
        <div className="treegrid-site__frame">
          <table
            ref={tableRef}
            className="treegrid-site__table"
            role={fixed ? 'treegrid' : undefined}
            aria-describedby={fixed ? helpId : undefined}
            data-fix="hierarchy"
            onKeyDown={onKeyDown}
          >
            <caption>Documentos del proyecto</caption>
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Tipo</th>
                <th scope="col">Responsable</th>
                <th scope="col">Actualizado</th>
              </tr>
            </thead>
            <tbody data-fix="expanded">
              {visibleRows.map((row) => {
                const isRowActive =
                  active.rowId === row.id && active.column === null
                const rowClasses = [
                  'treegrid-site__row',
                  `treegrid-site__row--level-${row.level}`,
                  row.hasChildren
                    ? 'treegrid-site__row--folder'
                    : 'treegrid-site__row--file',
                ].join(' ')

                return (
                  <tr
                    key={row.id}
                    className={rowClasses}
                    aria-level={fixed ? row.level : undefined}
                    aria-posinset={fixed ? row.posinset : undefined}
                    aria-setsize={fixed ? row.setsize : undefined}
                    aria-expanded={
                      fixed && row.hasChildren ? row.expanded : undefined
                    }
                    tabIndex={fixed ? (isRowActive ? 0 : -1) : undefined}
                    data-row-id={fixed ? row.id : undefined}
                    onFocus={
                      fixed
                        ? (event) => {
                            if (event.target === event.currentTarget) {
                              setActive({ rowId: row.id, column: null })
                            }
                          }
                        : undefined
                    }
                  >
                    <th
                      scope="row"
                      className="treegrid-site__name-cell"
                      {...cellProps(row.id, 0, true)}
                      onClick={
                        fixed && row.hasChildren
                          ? () => setFolderExpanded(row, !row.expanded)
                          : undefined
                      }
                    >
                      <span className="treegrid-site__name-wrap">
                        {row.hasChildren ? (
                          fixed ? (
                            <span
                              className="treegrid-site__caret"
                              aria-hidden="true"
                            >
                              {row.expanded ? '▾' : '▸'}
                            </span>
                          ) : (
                            // Barrera: solo responde al clic con ratón y el triángulo se lee en voz alta.
                            <span
                              className="treegrid-site__caret treegrid-site__caret--clickable"
                              onClick={() =>
                                setFolderExpanded(row, !row.expanded)
                              }
                            >
                              {row.expanded ? '▾' : '▸'}
                            </span>
                          )
                        ) : null}
                        <NodeGlyph
                          hasChildren={row.hasChildren}
                          level={row.level}
                        />
                        <span className="treegrid-site__node-name">
                          {row.name}
                        </span>
                      </span>
                    </th>
                    <td {...cellProps(row.id, 1)}>
                      <span
                        className={`treegrid-site__kind${
                          row.hasChildren
                            ? row.level > 1
                              ? ' treegrid-site__kind--subfolder'
                              : ' treegrid-site__kind--folder'
                            : ''
                        }`}
                      >
                        {row.kind}
                      </span>
                    </td>
                    <td {...cellProps(row.id, 2)}>{row.owner}</td>
                    <td
                      className="treegrid-site__updated"
                      {...cellProps(row.id, 3)}
                    >
                      {row.updated}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="treegrid-site__more-link">
          <a href={mainHref}>Ver historial completo de versiones</a>
        </p>
        <BrumaExtras main={mainHref} />
      </main>
      <BrumaFooter main={mainHref} />
    </div>
  )
}
