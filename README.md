# Signalroom

[Open the SOC investigation lab](https://shraveshavinash.github.io/signalroom/)

A sign-in alert looks serious. An endpoint shows a blocked connection. A server transfers far more data than usual. Which records actually change the decision?

Signalroom is my personal project for practising incident triage. My professional background is in vulnerability management. All five investigations here are fictional exercises.

## Try a case

Open an alert, expand the event rows and compare the timestamps, identities and activity. Pick the four strongest records, rate the severity, then choose two investigation steps and two containment decisions. The review explains each choice and includes a sample handoff.

| Case | What to examine |
| --- | --- |
| Impossible travel sign-in | Device history, sign-in sessions and mailbox activity |
| Suspicious PowerShell activity | Process lineage, file events and connection outcomes |
| Payroll phishing email | Message trace, authentication results and user interaction |
| Unusual outbound traffic | Baseline volume, change records and network flows |
| Unexpected admin role assignment | Approved permissions, audit records and effective access |

Evidence contributes 40 points. Severity, investigation and containment each contribute 20. The scoring guide explains the lab’s own severity policy.

## Run locally

From the repository root, start a static server with Python 3.

```sh
python -m http.server 8000 --directory docs --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The app uses HTML, CSS and browser JavaScript modules. No build step or package installation is required.

## Tests

With Node.js 20 or newer, run `node test.mjs`. The test compares all 50,400 valid answer combinations against an independent answer key. It also checks draft recovery, attempts, retries and completion counts.

## Design

- `docs/cases.js` holds the scenario records, decision options and feedback.
- `docs/model.js` defines scoring and progress rules.
- `docs/app.js` handles the interface, hash navigation and browser storage.
- `docs/glossary.js` contains the searchable reference.
- `docs/fonts/` includes the bundled fonts and their licence files.

GitHub Pages serves `/docs` from the `main` branch. All asset paths are relative to the site directory.

The lab never connects to a live security system. Notes and progress stay in the browser profile for this site. Visitors who share a browser profile can see the same saved state. Use fictional details only. The answer key is part of the client code, so this is a self-study tool.

## References

- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [Microsoft phishing investigation playbook](https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-phishing)
- [Microsoft Defender for Endpoint response actions](https://learn.microsoft.com/en-us/defender-endpoint/respond-machine-alerts)
- [Microsoft Entra monitoring for user accounts](https://learn.microsoft.com/en-us/entra/architecture/security-operations-user-accounts)
