import './bruma-site.css'

/*
 * El resto del espacio de clientes de Estudio Bruma: perfil, resumen del
 * proyecto, hitos, actividad, equipo y pie.
 *
 * Antes del treegrid solo hay contenido que no recibe el foco: con Tab desde
 * «Equipo» el foco entra directamente en el treegrid. Los enlaces secundarios
 * aparecen después del árbol de documentos.
 */

export function BrumaLogo() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 32 32"
      className="bruma-site__logo"
    >
      <rect width="32" height="32" rx="8" fill="#3730a3" />
      <rect x="6" y="7" width="9" height="7" rx="2" fill="#a5b4fc" />
      <rect x="6" y="17" width="20" height="8" rx="2" fill="#ffffff" />
      <rect x="18" y="7" width="8" height="7" rx="2" fill="#c7d2fe" />
    </svg>
  )
}

/** Perfil en cabecera: solo texto, sin parada de Tab antes del treegrid. */
export function BrumaUser() {
  return (
    <p className="bruma-site__user">
      <span aria-hidden="true" className="bruma-site__avatar">
        EM
      </span>
      <span className="bruma-site__user-text">
        Elena Morales
        <span>Dirección de proyecto</span>
      </span>
    </p>
  )
}

/** Resumen dinámico del proyecto encima de los documentos. */
export function BrumaSummary({
  totalCount,
  visibleCount,
}: {
  totalCount: number
  visibleCount: number
}) {
  return (
    <ul className="bruma-site__summary">
      <li>
        <span className="bruma-site__summary-label">Documentación</span>
        <span className="bruma-site__summary-value">
          <span className="bruma-site__mono">{totalCount}</span> elementos (
          <span className="bruma-site__mono">{visibleCount}</span> visibles)
        </span>
      </li>
      <li>
        <span className="bruma-site__summary-label">Fase actual</span>
        <span className="bruma-site__summary-value">Diseño y componentes</span>
      </li>
      <li>
        <span className="bruma-site__summary-label">Próxima entrega</span>
        <span className="bruma-site__summary-value">
          <span className="bruma-site__mono">20</span> de diciembre
        </span>
      </li>
    </ul>
  )
}

const milestones = [
  {
    phase: 'Fase 1 · Investigación',
    status: 'Completada',
    tone: 'done',
    detail: 'Entrevistas con vecinos y resumen de hallazgos validados.',
  },
  {
    phase: 'Fase 2 · Diseño y componentes',
    status: 'En revisión',
    tone: 'active',
    detail: 'Bocetos de portada y librería de botones, tablas y filtros.',
  },
  {
    phase: 'Fase 3 · Entrega y auditoría',
    status: '20 de diciembre',
    tone: 'pending',
    detail: 'Lista de verificación técnica y paquete final para desarrollo.',
  },
] as const

const activity = [
  {
    when: 'Hoy, 10:15',
    who: 'Lucía Gómez',
    text: 'Subió la revisión de «Bocetos de portada.fig» dentro de Diseño.',
  },
  {
    when: 'Hoy, 09:30',
    who: 'Elena Morales',
    text: 'Actualizó las notas de «Investigación» tras la reunión con Ribera.',
  },
  {
    when: '8 dic',
    who: 'Andrés Ruiz',
    text: 'Añadió criterios de teclado en «Tablas y filtros.fig» (Componentes).',
  },
]

const team = [
  { initials: 'EM', name: 'Elena Morales', role: 'Dirección de proyecto' },
  { initials: 'LG', name: 'Lucía Gómez', role: 'Diseño de interacción' },
  { initials: 'AR', name: 'Andrés Ruiz', role: 'Accesibilidad y código' },
]

export function BrumaExtras({ main }: { main: string }) {
  return (
    <div className="bruma-site__more">
      <section aria-labelledby="bruma-hitos">
        <h2 id="bruma-hitos">Hitos del proyecto</h2>
        <ul className="bruma-site__milestones">
          {milestones.map((item) => (
            <li
              key={item.phase}
              className={`bruma-site__milestone bruma-site__milestone--${item.tone}`}
            >
              <p className="bruma-site__milestone-tag">{item.status}</p>
              <h3>{item.phase}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="bruma-site__panels">
        <section
          aria-labelledby="bruma-actividad"
          className="bruma-site__panel"
        >
          <h2 id="bruma-actividad">Actividad reciente</h2>
          <ul className="bruma-site__activity">
            {activity.map((entry) => (
              <li key={`${entry.when}-${entry.who}`}>
                <p className="bruma-site__activity-meta">
                  <strong>{entry.who}</strong> ·{' '}
                  <span className="bruma-site__mono">{entry.when}</span>
                </p>
                <p>{entry.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="bruma-equipo" className="bruma-site__panel">
          <h2 id="bruma-equipo">Equipo asignado</h2>
          <ul className="bruma-site__team">
            {team.map((member) => (
              <li key={member.name}>
                <span aria-hidden="true" className="bruma-site__member-badge">
                  {member.initials}
                </span>
                <span>
                  <strong>{member.name}</strong>
                  <span className="bruma-site__member-role">{member.role}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="bruma-site__download">
            <a className="bruma-site__cta" href={main}>
              Descargar paquete de entrega
            </a>
          </p>
        </section>
      </div>
    </div>
  )
}

export function BrumaFooter({ main }: { main: string }) {
  return (
    <footer className="bruma-site__footer">
      <div className="bruma-site__footer-grid">
        <div>
          <p className="bruma-site__footer-brand">
            <BrumaLogo />
            Estudio Bruma
          </p>
          <p className="bruma-site__footer-text">
            Diseño de servicios públicos digitales y accesibilidad desde 2018.
          </p>
          <address className="bruma-site__address">
            Calle de Colón, 42, 3.º
            <br />
            46004 Valencia · hola@estudiobruma.ejemplo
          </address>
        </div>
        <nav aria-label="Espacio de trabajo" className="bruma-site__footer-nav">
          <p className="bruma-site__footer-title">Espacio cliente</p>
          <a href={main}>Todos los proyectos</a>
          <a href={main}>Documentación</a>
          <a href={main}>Actas de revisión</a>
        </nav>
        <nav aria-label="Estudio" className="bruma-site__footer-nav">
          <p className="bruma-site__footer-title">Estudio Bruma</p>
          <a href={main}>Metodología</a>
          <a href={main}>Equipo</a>
          <a href={main}>Contacto</a>
        </nav>
      </div>
      <div className="bruma-site__legal">
        <p>
          © 2026 Estudio Bruma · Web de demostración: el estudio y los archivos
          son ficticios.
        </p>
        <nav aria-label="Legal" className="bruma-site__legal-links">
          <a href={main}>Aviso legal</a>
          <a href={main}>Privacidad</a>
          <a href={main}>Accesibilidad</a>
        </nav>
      </div>
    </footer>
  )
}
