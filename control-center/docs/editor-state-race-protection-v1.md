# Editor State & Race Protection V1

Scope: Social Publisher and Social Inbox. Request generations reject stale load responses; audit and conversation rows are scoped to their selected identity. Social captions preserve local dirty channels during same-event refresh and adopt new untouched values. Inbox draft refresh preserves edited text; stale assistant drafts require explicit review before send. Synchronous send/sync locks prevent duplicate local actions.

Limitations: local state does not persist across workspace unmount; backend reconciliation, multi-admin write conflicts and remaining asynchronous Social management/picker actions are separate follow-ups. No production writes or migration required for this PR.
