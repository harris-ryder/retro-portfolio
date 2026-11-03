import React from 'react'

/** Work split across servers, left to right: each server a box holding its
 *  steps in order, a hairline from one server to the next, and under them the
 *  phone, which hears from both. An elbow runs from the first server's left
 *  edge and another from the last server's right edge into the phone, each
 *  labelled with what that server tells it, and the phone shows both messages,
 *  so two verdicts that can disagree sit side by side. Drawn with Turn's
 *  frame, type and hairlines (see .turn in globals.css); on a narrow column
 *  the servers stack and their steps wrap. */

export interface Server {
  name: string
  line: string
  /** each step's name, then what it does */
  steps: [string, string][]
}

export function Servers({ servers, told, phone, label }: {
  servers: Server[]
  /** what the first and the last server tell the phone */
  told: [string, string]
  /** the messages on the phone */
  phone: string[]
  label: string
}) {
  return (
    <div className="turn" role="img" aria-label={label}>
      <div className="sv-row">
        {servers.map((server, i) => (
          <React.Fragment key={server.name}>
            {i > 0 && <div className="sv-link" />}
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
        <div className="sv-elbow sv-elbow-left"><span>{told[0]}</span></div>
        <div className="sv-phone">
          <div className="turn-line">Phone</div>
          {phone.map(message => <div key={message} className="mp-file sv-message" data-picked>{message}</div>)}
        </div>
        <div className="sv-elbow sv-elbow-right"><span>{told[1]}</span></div>
      </div>
    </div>
  )
}
