import type { ExampleDefinition } from '../types'
import { DocumentTreegrid } from './DocumentTreegrid'

export const documentTreegridExample: ExampleDefinition = {
  slug: 'carpetas',
  name: 'Documentos de un proyecto en carpetas',
  lesson: '5.4',
  lessonTitle: 'Treegrid: filas jerárquicas que se pliegan y despliegan',
  title: 'Documentos del proyecto · Estudio Bruma',
  tryIt: [
    'Pulsa Tab desde «Equipo» para entrar en el árbol de documentos.',
    'Baja con la flecha abajo hasta «Diseño» y pulsa la flecha derecha para desplegarla.',
    'Entra en «Componentes» (subcarpeta dentro de Diseño) y despliégala con Espacio o flecha derecha.',
    'Con un lector de pantalla, comprueba el nivel de cada fila, su estado y el aviso de cambios.',
  ],
  fixes: [
    {
      id: 'hierarchy',
      title: 'La jerarquía solo se ve por la sangría',
      where: 'Tabla «Documentos del proyecto».',
      problem:
        'Sin rol ni niveles, el lector lee una tabla plana: archivos sueltos mezclados con carpetas y subcarpetas.',
      solution:
        'Se usa role="treegrid" con aria-level, aria-posinset y aria-setsize en cada fila, y role="gridcell" en las celdas de datos.',
      before:
        '<table>\n  <tr><th>Diseño</th><td>Carpeta</td>…</tr>\n  <tr><th>Componentes</th><td>Subcarpeta</td>…</tr>\n</table>',
      after:
        '<table role="treegrid" aria-describedby="ayuda">\n  <tr aria-level="1" aria-posinset="2" aria-setsize="3">…</tr>\n  <tr aria-level="2" aria-posinset="2" aria-setsize="2">…</tr>\n</table>',
    },
    {
      id: 'expanded',
      title: 'El icono no dice si la carpeta está abierta',
      where: 'Filas con carpetas desplegables.',
      problem:
        'El símbolo «▸» se anuncia como «triángulo» y no comunica si la carpeta está abierta o cerrada.',
      solution:
        'Se oculta el triángulo con aria-hidden="true" y se añade aria-expanded solo en las filas que tienen elementos dentro.',
      before: '<th><span>▸</span> Diseño</th>',
      after:
        '<tr aria-expanded="false">\n  <th><span aria-hidden="true">▸</span> Diseño</th>\n</tr>',
    },
    {
      id: 'status',
      title: 'Los cambios al abrir o cerrar no se anuncian',
      where: 'Aviso encima de la tabla.',
      problem:
        'Al desplegar o plegar una carpeta, aparecen o desaparecen filas sin confirmación audible.',
      solution:
        'Una región viva fija con role="status" anuncia qué carpeta se ha abierto (con cuántos elementos) o cerrado.',
      before: '<p class="aviso"></p>',
      after: '<p role="status">Carpeta «Diseño» desplegada: 2 elementos.</p>',
    },
    {
      id: 'keyboard',
      title: 'Las carpetas solo se abren con el ratón',
      where: 'Navegación por el árbol y sus celdas.',
      problem:
        'Con Tab el foco salta la tabla entera y las flechas no despliegan, pliegan ni recorren columnas.',
      solution:
        'Una única parada de Tab con tabindex itinerante en filas y celdas, instrucción en aria-describedby y flechas APG.',
      before: '<span onclick="alternar()">▸</span>',
      after:
        '<tr tabindex="0" aria-level="1" aria-expanded="false">\n  <th tabindex="-1">…</th>\n</tr>',
    },
  ],
  Page: DocumentTreegrid,
}
