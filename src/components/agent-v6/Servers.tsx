import React from 'react'
import { Live } from './Live'

/** Work split across servers, left to right: each server a box holding its
 *  steps in order, an arrow from one server to the next, and under them the
 *  phone, which hears from both. An elbow runs from the first server's left
 *  edge and another from the last server's right edge into the phone, each
 *  labelled on its last run with what that server says, so two verdicts that
 *  disagree meet at the phone, which shows the widget broken. Drawn with
 *  Turn's frame, type and hairlines (see .turn in globals.css); on a narrow
 *  column the servers stack and their steps wrap. Played by Live: the agent's
 *  word reaches the phone first and the frame appears, then the build's, and
 *  the cross is drawn through it. */

// an arrowhead in the line's own grey and weight, its tip on the line's centre
export function Head({ className }: { className: string }) {
  return (
    <svg className={`sv-head ${className}`} width="5" height="9" viewBox="0 0 5 9" aria-hidden>
      <path d="M0 0.5 L4.5 4.5 L0 8.5" />
    </svg>
  )
}

export interface Server {
  name: string
  line: string
  /** each step's name, then what it does */
  steps: [string, string][]
}

export function Servers({ servers, told, label }: {
  servers: Server[]
  /** what the first and the last server tell the phone */
  told: [string, string]
  label: string
}) {
  return (
    <Live kind="servers" className="turn" label={label}>
      <div className="sv-row">
        {servers.map((server, i) => (
          <React.Fragment key={server.name}>
            {i > 0 && <div className="sv-link"><Head className="sv-head-link" /></div>}
            <div className="turn-box sv-server">
              <div className="turn-head"><span className="turn-name">{server.name}</span></div>
              <div className="turn-line">{server.line}</div>
              <div className="sv-steps">
                {server.steps.map(([name, what], j) => (
                  <React.Fragment key={j}>
                    {j > 0 && <div className="sv-step-link" />}
                    <div className="mp-file sv-step" data-picked>
                      <div>{name}</div>
                      <div className="sv-what">{what}</div>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>
      <div className="sv-fan">
        <div className="sv-elbow sv-elbow-left"><span>{told[0]}</span><Head className="sv-head-in" /></div>
        <div className="sv-phone">
          <div className="turn-line sv-phone-name">Phone</div>
          {/* the widget, broken: an empty frame crossed through */}
          <svg className="sv-widget" viewBox="0 0 64 64" aria-hidden>
            <rect x="0.5" y="0.5" width="63" height="63" />
            <path d="M0.5 0.5 L63.5 63.5 M63.5 0.5 L0.5 63.5" />
          </svg>
        </div>
        <div className="sv-elbow sv-elbow-right"><span>{told[1]}</span><Head className="sv-head-in sv-head-back" /></div>
      </div>
    </Live>
  )
}
