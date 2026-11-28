import SiteHeader from '../organisms/SiteHeader.jsx'

export default function LabTemplate({ left, center, right }) {
  return (
    <div className="lab-template" id="prototype">
      <SiteHeader />

      <main className="lab-main">
        <div className="panel-column">{left}</div>
        <div className="stage-column">{center}</div>
        <div className="panel-column">{right}</div>
      </main>

      <footer className="lab-footer">
        <span>SWITCHLAB / PROTOTYPE v0.1</span>
        <div className="lab-footer__meta">
          <span>REACT + R3F</span>
          <span>ATOMIC DESIGN</span>
          <span>KELOMPOK B3 · SHIFT B</span>
        </div>
      </footer>
    </div>
  )
}
