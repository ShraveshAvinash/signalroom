// All records and policies belong to a fictional organization. The log display uses normalized fields.
export const severity = [
  ['Low','Expected activity confirmed. No evidence of harm.'],
  ['Medium','A credible threat was blocked, or exposure remains unconfirmed.'],
  ['High','Likely or confirmed compromise with limited known scope.'],
  ['Critical','Active control of privileged access, widespread compromise, or severe business impact.']
]
export const levels = ['Beginner','Intermediate','Advanced']
export const cases = [
{
 title:'Impossible travel sign-in', category:'Authentication', icon:'fingerprint', color:'blue', level:0, minutes:10,
 date:'Oct 6, 2026',
 brief:'Two successful sign-ins for finance analyst Maya Chen appeared thousands of kilometres apart within minutes. Determine whether a corporate VPN explains the alert and whether anyone accessed her data.',
 logs:[
 ['08:12:03','Sign-in','Maya Chen signed in from Toronto','Account=m.chen | Device=FIN-LT-07 · compliant | Client IP=192.0.2.18 | Location=Toronto, CA | Session=A-212 · MFA passed',1,'Establishes Maya’s normal device, location and session just before the alert.'],
 ['08:12:50','Sign-in','Background token refresh','Account=d.singh | Device=OPS-22 | Location=Toronto, CA | Result=Success',0,'The refresh belongs to a different person and device.'],
 ['08:14:17','VPN','Scheduled gateway health check','Gateway=CA-East | Probe=internal | Status=Healthy | Connections=613',0,'Gateway availability cannot establish which path Maya’s session used.'],
 ['08:19:21','Sign-in','New browser signed in from Lisbon','Account=m.chen | Device=Unmanaged · new browser | Client IP=203.0.113.42 | Location=Lisbon, PT | Session=B-407 · MFA accepted | Network=Outside corporate VPN ranges',1,'The same account succeeded seven minutes later from an unfamiliar device outside known VPN ranges. Geography alone is weak evidence.'],
 ['08:19:44','Mail audit','Payroll folder opened','Account=m.chen | Session=B-407 | Client IP=203.0.113.42 | Operation=Read · 14 messages | Export=No export recorded',1,'The session identifier ties real mailbox access to the second sign-in. It does not prove an export.'],
 ['08:20:02','Device','Compliance sync completed','Device=FIN-LT-10 | Owner=p.gill | Profile=Finance baseline | State=Compliant',0,'A compliant laptop in the same department is unrelated to either session.'],
 ['08:21:09','Mail audit','Shared calendar synchronized','Account=conf-room-3 | Client=Meeting panel | Operation=Calendar sync | Result=Success',0,'Routine room activity has no account or session in common with the alert.'],
 ['08:24:31','Help desk','Identity check completed by phone','Ticket=HD-391 | Contact=Maya Chen · directory callback | Statement=In Toronto, no VPN or travel. Approved an unexpected prompt by mistake. | Session denied by user=B-407',1,'A trusted callback explains the accepted MFA challenge and rules out expected travel for this user.']
 ],
 sev:2, verdict:'Likely account takeover',
 reasoning:'Maya disowns the Lisbon session, and its ID appears on a payroll folder read. That supports unauthorized access to one mailbox. There is no evidence yet of privileged control or a wider incident.',
 investigate:[
 ['Compare both sessions with device history, VPN exits and the verified callback.',1,'Independent sources distinguish a sign-in anomaly from unauthorized use.'],
 ['Use the IP location alone to confirm a breach.',0,'IP location can reflect a VPN exit or a provider’s routing. Compare device and session IDs first.'],
 ['Trace session B-407 through mailbox rules, file access and other sign-ins.',1,'Follow the same session to establish scope and check for continuing access.'],
 ['Prioritize a vulnerability rescan of FIN-LT-07 to explain the second session.',0,'A rescan cannot show who used a cloud session. There is no sign of a flaw on her managed laptop.']
 ],
 contain:[
 ['Block only the Lisbon IP and leave the session active.',0,'An existing session may remain usable and the source can change. Contain the identity.'],
 ['Use the approved process to restrict Maya’s sign-in and revoke her sessions.',1,'Restrict new access and invalidate sessions where supported. Confirm access stops.'],
 ['Disable mailbox access for the entire finance department.',0,'The known scope is one account. A department-wide outage has no supporting evidence.'],
 ['Coordinate a secure password reset, verify MFA methods and monitor for renewed access.',1,'Recover the account through a trusted channel and check for unfamiliar authentication methods before restoring access.']
 ],
 handoff:'At 08:19 UTC, an unrecognized session for m.chen read 14 payroll messages. The user denies the session. Request identity containment now, preserve sign-in and mail records, and have the privacy lead assess the data involved.',
 bridge:'Use the same validation habit you apply to a scanner finding. Match the alert to independent evidence before assigning impact. Here the session ID carries more weight than the location label.'
},
{
 title:'Suspicious PowerShell activity',category:'Endpoint',icon:'monitor',color:'violet',level:1,minutes:15,date:'Oct 8, 2026',
 brief:'Endpoint detection flagged PowerShell on HR-WS-14 during an approved software rollout. The alert shows a blocked connection. Decide whether the workstation still needs containment.',
 logs:[
 ['10:00:12','Deployment','Inventory update started','Host=HR-WS-14 | Change=CHG-160 | Signed package=Fleet Inventory | Scope=Inventory agent only · no Office automation',0,'The change is useful context, but it describes a different process and cannot account for the Office activity.'],
 ['10:01:11','Endpoint','Routine script completed','Host=IT-WS-02 | User=svc.inventory | Parent=Management agent | Interpreter=PowerShell | Signature=Approved | Exit=0',0,'The interpreter matches, but the host, account and parent differ.'],
 ['10:03:32','Endpoint','Office launched PowerShell','Host=HR-WS-14 | User=l.reyes | Parent=Word · applicant.docm | Child=PowerShell · PID 4812 | Status=Started',1,'The parent, document and user tie script execution to an unexpected source on the affected device.'],
 ['10:03:35','File audit','Unsigned application created','Host=HR-WS-14 | Writer=PowerShell · PID 4812 | File=profile-viewer.exe | Folder=User temporary files | Artifact=F-73',1,'The same process wrote an unrecognized executable. This connects the document to a second artifact.'],
 ['10:03:39','Endpoint','New application started','Host=HR-WS-14 | Parent=PowerShell · PID 4812 | Image=profile-viewer.exe · PID 5024 | Artifact=F-73 | State=Running · no isolation',1,'Execution succeeded before any network block. The process may still be active.'],
 ['10:03:40','Proxy','Outbound request blocked','Host=HR-WS-14 | Process=profile-viewer.exe · PID 5024 | Destination=sync-cache.example | Result=Denied | Bytes transferred=0',1,'Correlates suspicious network intent to the new process. The block applies only to this request.'],
 ['10:04:02','Proxy','Update service connected','Host=HR-WS-29 | Destination=updates.corp.example | Process=Fleet Inventory | Result=Allowed',0,'A different workstation contacted an approved service.'],
 ['10:04:17','File audit','Office template synchronized','Host=HR-WS-14 | Parent=Signed sync client | Path=Corporate templates | File=Interview.dotx | Artifact=T-18',0,'A separate file and approved client do not connect to the suspicious process tree.']
 ],
 sev:2, verdict:'Likely workstation compromise',
 reasoning:'An Office document spawned a script that wrote and launched an unknown application. The proxy blocked one request after execution. The evidence supports compromise on one workstation without showing a wider impact.',
 investigate:[
 ['Interpret the proxy block as proof that execution was prevented.',0,'The application was already running when the proxy acted. Separate execution and network outcomes.'],
 ['Preserve the endpoint timeline and collect the document, file metadata and process tree through EDR.',1,'Preserve volatile context while containment proceeds. The parent and child IDs establish a timeline.'],
 ['Treat the approved inventory rollout as the explanation for all script activity.',0,'The approved package does not involve Word. Match a change to the actual parent and process.'],
 ['Check other devices and mail deliveries for the same artifact and process sequence.',1,'Determine whether the document or application affected additional systems.']
 ],
 contain:[
 ['Isolate HR-WS-14 through the approved EDR workflow and verify isolation.',1,'Targeted isolation limits communications while preserving a management path for responders.'],
 ['Reimage the workstation immediately, before preserving any investigation data.',0,'Premature reimaging destroys context needed to determine the extent of compromise.'],
 ['Coordinate removal of the running threat and quarantine the identified artifact after collection.',1,'Stop active harm and preserve a sample through the response team. Confirm the process stays stopped before recovery.'],
 ['Pause every HR deployment and leave the affected device connected.',0,'Pausing an unrelated deployment does not address the running application.']
 ],
 handoff:'Word launched PowerShell on HR-WS-14 at 10:03 UTC. Artifact F-73 ran and attempted an outbound connection that was denied. Request targeted EDR isolation and collection, then check whether other recipients executed the document.',
 bridge:'Inventory and approved-change records are useful for verifying exposure. For an active endpoint alert, add process lineage and execution state before choosing the response.'
},
{
 title:'Payroll phishing email',category:'Phishing',icon:'mail',color:'amber',level:0,minutes:10,date:'Oct 13, 2026',
 brief:'An employee reported a message about an urgent payroll adjustment. The real payroll team also sent a bulletin today. Determine which message is suspicious, who received it and whether anyone reached the linked page.',
 logs:[
 ['11:20:00','Mail trace','Monthly payroll bulletin delivered','Message=PAY-77 | From=payroll@northline.example | Recipients=412 | Auth=Aligned · internal | Subject=October payroll dates',0,'This is the internal bulletin. Its ID and subject differ from the report.'],
 ['11:24:07','Help desk','Employee reported an urgent adjustment','Reporter=e.brown | Message=EXT-319 | Subject=Urgent payroll adjustment | Statement=Unexpected request to verify bank details',1,'The report gives a message identifier and explains the social engineering concern.'],
 ['11:24:09','Mail trace','External message delivery summary','Message=EXT-319 | Delivered=11:22 UTC · 12 mailboxes | Quarantined=0 | Copies still present=12',1,'The trace defines the population at risk. Reporting a message did not remove the other copies.'],
 ['11:24:13','Gateway','Sender and link analysis completed','Message=EXT-319 | Display name=Northline Payroll | From=claims@notice-pay.example | DMARC=Fail | Link=pay-review.example | Verdict=Credential phishing',1,'Sender mismatch, an unrelated destination and the gateway verdict support a phishing assessment.'],
 ['11:25:21','Proxy','Benefits portal opened','Account=e.brown | Destination=benefits.northline.example | Referrer=Employee intranet | Result=Allowed',0,'The reporter used the internal portal, which is a different destination.'],
 ['11:26:00','Mail trace','Delivery exception recorded','Message=EXT-301 | Recipient=former employee | Result=Rejected | Subject=Travel receipt',0,'This bounce has a different message identifier.'],
 ['11:28:00','Proxy','Click protection summary updated','Message=EXT-319 | Destination=pay-review.example | Users who clicked=2 of 12 | Outcome=Both blocked before page load | Other visits observed=0 through 11:28 UTC',1,'Two attempts were blocked. No successful visit is visible in the supplied telemetry, so credential exposure remains unconfirmed.'],
 ['11:28:17','Gateway','Internal newsletter scan completed','Message=PAY-77 | Links=Intranet only | Verdict=Clean',0,'A different legitimate message cannot clear the reported email.']
 ],
 sev:1,verdict:'Delivered phishing, no confirmed compromise',
 reasoning:'Twelve malicious copies remain accessible. Both observed clicks were blocked before the page loaded, so the current issue is exposure. Escalate if a successful visit, credential submission or suspicious sign-in emerges.',
 investigate:[
 ['Preserve the original headers and trace EXT-319 and related copies across recipients.',1,'The message ID and related indicators let you scope the campaign without confusing it with the bulletin.'],
 ['Count all 412 bulletin recipients as exposed based on the payroll subject.',0,'The bulletin has a different message ID. Similar wording does not establish campaign membership.'],
 ['Conclude that both users disclosed passwords because they clicked.',0,'Both requests were blocked before page load. Confirm actual interaction and review sign-ins.'],
 ['Contact the two users through trusted channels and correlate web, sign-in and endpoint records.',1,'Check for alternate routes or unobserved interaction before ruling out compromise.']
 ],
 contain:[
 ['Reset passwords for all 412 bulletin recipients.',0,'The bulletin is unrelated, and even the suspicious message has no confirmed credential submission.'],
 ['Preserve a sample, then quarantine matching messages across affected mailboxes.',1,'Remove the lure at its actual scope and verify removal.'],
 ['Block the verified phishing destination and warn the twelve recipients through a trusted channel.',1,'Prevent renewed access and give exposed users a clear reporting path.'],
 ['Remove only the reporter’s copy and wait for more reports.',0,'Eleven other copies would remain available. A report gives you a starting point for scoping.']
 ],
 handoff:'EXT-319 impersonated payroll and reached 12 mailboxes. Two observed attempts to visit the site were blocked. Request campaign-wide removal and a destination block. Confirm user interaction before treating credentials as exposed.',
 bridge:'Treat delivery, interaction and compromise as separate states, much as you distinguish software presence, a vulnerable version and exploitability.'
},
{
 title:'Unusual outbound traffic',category:'Network',icon:'globe',color:'teal',level:1,minutes:15,date:'Oct 15, 2026',
 brief:'A file server sent 18 GB to an unfamiliar external address during the night. Its usual hourly outbound volume is under 300 MB. Decide whether the transfer requires a block or has a verified business explanation.',
 logs:[
 ['00:45:07','Change log','Backup migration approved','Change=CHG-842 | Host=FS-02 | Job=BK-51 · encrypted snapshot | Window=01:00–02:00 UTC | Target=vault-west.example · 198.51.100.62 | Expected=17–20 GB',1,'An approved change predicts the exact host, destination, time and expected volume. Verify it against actual activity.'],
 ['00:50:02','Firewall','External connection denied','Host=WEB-01 | Remote=198.51.100.91 | Direction=Inbound | Outcome=Denied',0,'A denied inbound connection to a different server has no link to this transfer.'],
 ['01:00:00','Endpoint','Scheduled service opened a connection','Host=FS-02 | Process=Approved, signed backup agent | Run as=svc.backup | Job=BK-51 | Destination=198.51.100.62 | Socket=S-19',1,'The connection came from the approved backup process and expected service account, tied to the job ID.'],
 ['01:03:28','DNS','New vendor lookup recorded','Host=DEV-06 | Name=testing-storage.example | Answer=203.0.113.80 | Result=Resolved',0,'This lookup concerns a different device and address.'],
 ['01:09:44','Change log','Printer fleet maintenance finished','Change=CHG-824 | Site=West office | Owner=Print services | Status=Closed',0,'A similar change number does not place it in the backup workflow.'],
 ['01:32:12','Firewall','Large outbound flow completed','Host=FS-02 | Remote=198.51.100.62 | Socket=S-19 | Outbound=18.0 GB · encrypted | Inbound=42 MB | Started=01:00 UTC',1,'The measured flow matches the process socket, approved endpoint, volume and time window. Encryption alone would not validate it.'],
 ['01:34:03','Backup','Snapshot receipt verified','Host=FS-02 | Job=BK-51 | Target=vault-west.example | Received=18.0 GB | Manifest=Matched · owner confirmed in change record',1,'The receiving system independently accounts for the volume and content of the job.'],
 ['01:38:50','Endpoint','Antivirus definitions updated','Host=FS-02 | Service=Endpoint agent | Status=Success | Transfer=41 MB inbound',0,'Same host, different direction and process. It does not explain 18 GB leaving the server.']
 ],
 sev:0,verdict:'Verified backup migration',
 reasoning:'The approved window, process, socket and independent receipt all match. The volume anomaly is real, but the records account for it. There is no current evidence of unauthorized data transfer.',
 investigate:[
 ['Classify the transfer as confirmed data theft because it exceeds the baseline.',0,'A baseline flags anomalies. The job context determines whether they are expected.'],
 ['Match the approved change, owner, destination and schedule to the observed transfer.',1,'An approved migration must match what happened, including the address and time.'],
 ['Reconcile the process socket and byte count with the backup job and receiving manifest.',1,'Corroborate the change with independent endpoint and destination records.'],
 ['Treat encrypted traffic as sufficient evidence that the transfer is safe.',0,'Encryption says little about authorization. Check which process sent what, and to whom.']
 ],
 contain:[
 ['Keep the verified backup running and document the evidence for a benign closure.',1,'No disruptive action is warranted for a validated migration. Keep the audit trail.'],
 ['Permanently exempt FS-02 from outbound monitoring.',0,'A broad exception would conceal unrelated transfers from the server.'],
 ['Block the vault address and isolate FS-02 despite the matching receipt.',0,'Disrupting a verified backup could damage recovery readiness without reducing a demonstrated risk.'],
 ['Retain monitoring and flag deviations from the approved job, destination or transfer window.',1,'Monitor narrowly. Reopen if later activity falls outside the verified change.']
 ],
 handoff:'FS-02 transferred 18 GB to the approved vault between 01:00 and 01:32 UTC. Job BK-51, socket S-19 and the receipt match CHG-842. Close as expected activity without blocking the backup. Keep monitoring for deviations.',
 bridge:'Apply the same specificity you use for a vulnerability exception. Record the owner, exact scope, duration and conditions for reassessment.'
},
{
 title:'Unexpected admin role assignment',category:'Account changes',icon:'user',color:'rose',level:2,minutes:20,date:'Oct 19, 2026',
 brief:'A contractor account gained an organization-wide administrator role outside normal hours. There is an approved support change tonight. Check the scope of the approval and determine whether privileged access is being misused.',
 logs:[
 ['21:50:00','Change log','Temporary support access approved','Change=CHG-907 | Target=c.park · contractor | Role=Helpdesk Reader only | Duration=45 minutes | Approval=Time-limited activation required',1,'The approval authorizes a narrow read-only role, never a permanent tenant-wide privilege.'],
 ['21:54:03','Directory','Staff telephone number changed','Actor=h.moss | Target=h.moss | Field=Office phone | Result=Success',0,'This is a different account and a routine profile field.'],
 ['22:01:11','Role audit','Reader access activated','Actor=ops.lead | Target=k.owen | Role=Helpdesk Reader | Approval=CHG-901 · 30 minutes',0,'The reader role sounds relevant, but both the ticket and recipient differ.'],
 ['22:04:20','Role audit','Permanent administrator role granted','Actor=a.mills | Target=c.park | Role=Global Administrator | Duration=Permanent · direct grant | Approval=None | Session=P-114',1,'The direct permanent grant conflicts with the approved role, scope and activation mechanism. Investigate the granting account too.'],
 ['22:05:03','Directory','New authentication method registered','Actor=c.park | Target=c.park | Method=Unrecognized authenticator | Session=C-881 | Device=Unmanaged | Result=Success',1,'The new method could preserve access to the newly privileged identity. It needs independent verification.'],
 ['22:05:38','Sign-in','Service token renewed','Account=svc.reports | Client=Scheduled reporting | Session=R-730 | Result=Success',0,'The reporting identity and session do not match either account.'],
 ['22:06:10','Role audit','Second administrator added','Actor=c.park | Target=t.vendor | Role=Global Administrator | Session=C-881 | Approval=None | Result=Success',1,'The contractor used the new privilege to expand tenant control. This is active misuse beyond a single grant.'],
 ['22:07:13','Change log','Maintenance notice distributed','Ticket=CHG-790 | Service=Printer portal | Owner=Support desk | Window=22:00–23:00 UTC',0,'A concurrent maintenance window is not authorization for directory changes.']
 ],
 sev:3, verdict:'Active misuse of tenant-wide privileges',
 reasoning:'The contractor received a permanent administrator grant outside the approved change, registered an unfamiliar method and granted a second account the same powers. Broad administrative control is actively spreading.',
 investigate:[
 ['Preserve directory and authentication logs and reconstruct both grants, sessions and authentication changes.',1,'Identify the initiator and every beneficiary. The second grant broadens the incident.'],
 ['Limit the review to the contractor’s current role list.',0,'Current state omits the actor, second account, authentication method and historical changes.'],
 ['Confirm scope with the change owner independently and check for related policy and access changes.',1,'Use a trusted channel and look beyond these roles for other changes made with the privilege.'],
 ['Accept the grant because a support change exists for the same contractor.',0,'CHG-907 permits only temporary read-only access. A ticket must match entitlement and duration.']
 ],
 contain:[
 ['Remove c.park’s role alone and close the alert.',0,'The second grant, unfamiliar method and initiating identity still require action.'],
 ['Escalate immediately to incident command and identity responders, keeping verified emergency access available.',1,'Coordinate a critical response through trusted operators so legitimate responders retain control.'],
 ['Disable every administrator, including emergency recovery accounts.',0,'A blanket lockout could prevent recovery and leave no trusted path to regain control.'],
 ['Coordinate reversal of both grants, restriction of implicated identities, session revocation and removal of unverified methods.',1,'Preserve the records, contain each path to privilege and verify effective access after the changes.']
 ],
 handoff:'CHG-907 covered temporary reader access. At 22:04 UTC a.mills granted c.park permanent Global Administrator. Session C-881 then registered a method and elevated t.vendor. Escalate immediately and use verified recovery access to contain all implicated identities.',
 bridge:'As in remediation tracking, verify the actual end state. Removing the initial grant is incomplete if a second identity or an unverified authentication method still provides access.'
}
]
