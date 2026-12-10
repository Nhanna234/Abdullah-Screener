// Research page: questions asked about the strategy, with the answers and the data behind them.
// Content lives in researchData.js — add new studies there (newest first), not in this file.
import React from 'react'
import { FlaskConical } from 'lucide-react'
import { RESEARCH_UPDATED, STUDIES } from './researchData.js'

function DataTable({ caption, columns, rows, note }) {
  return <figure className="research-table">
    <figcaption>{caption}</figcaption>
    <div className="table-scroll"><table>
      <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
    </table></div>
    {note && <p className="research-note">{note}</p>}
  </figure>
}

function Item({ item, number }) {
  return <article className="research-item">
    <h3><span className="research-q">Q{number}</span>{item.q}</h3>
    <p className="research-answer"><strong>Answer:</strong> {item.a}</p>
    {item.points?.length > 0 && <ul>{item.points.map((point, i) => <li key={i}>{point}</li>)}</ul>}
    {item.tables?.map((table, i) => <DataTable key={i} {...table}/>)}
    {item.image && <img className="research-chart" src={item.image.src} alt={item.image.alt} loading="lazy"/>}
    {item.note && <p className="research-note">{item.note}</p>}
  </article>
}

export default function Research() {
  let number = 0
  return <>
    <div className="section-header"><div><h2>Research</h2>
      <p>Questions asked about this strategy and what the data showed, newest study first.</p></div></div>
    <div className="notice"><FlaskConical size={16}/>
      <span>Each answer is followed by the numbers and charts behind it. Studies use real NSE prices unless marked as a
        simulation. Last updated {RESEARCH_UPDATED}.</span></div>
    <nav className="rules-toc" aria-label="Research studies">
      {STUDIES.map(study => <a key={study.id} href={'#research-' + study.id}>{study.title}</a>)}
    </nav>
    {STUDIES.map(study => <section key={study.id} id={'research-' + study.id} className="panel rules-section research-study">
      <div className="research-head"><h2>{study.title}</h2><span className="research-date">{study.date}</span></div>
      {study.summary && <p className="research-summary">{study.summary}</p>}
      {study.items.map(item => <Item key={item.q} item={item} number={++number}/>)}
    </section>)}
    <p className="rules-foot"><FlaskConical size={14}/> Research on historical data, not investment advice.</p>
  </>
}
