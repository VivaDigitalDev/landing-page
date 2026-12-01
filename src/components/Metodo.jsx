import { metodo } from '../content.js'
import { Rich } from './ui.jsx'

// los cuatro pasos del método como línea de tiempo (las piezas de clientes van solo en Trabajos)
export default function Metodo() {
  return (
    <section className="section ground-surface" id="metodo" style={{ "--hm": 2 }} aria-labelledby="metodo-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="metodo-h"><Rich text={metodo.title} /></h2>
          <p>{metodo.lead}</p>
        </div>
        {/* línea de tiempo: los cuatro pasos sobre una misma línea, cada uno con su número */}
        <ol className="pasos">
          {metodo.steps.map((s) => (
            <li className="paso" key={s.n}>
              <span className="paso__n" aria-hidden="true">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
