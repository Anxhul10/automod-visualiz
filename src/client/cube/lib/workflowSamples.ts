import { sampleYaml } from './sampleYaml';

export const extendedWorkflowYaml = `---
# RULE 1 — Mark very new users

type: any

author:
  account_age: "< 3 days"

set_flair:
  text: "NEWUSER"

comment: |
  Welcome {{author}}!

---

# RULE 2 — Remove suspicious posts from NEWUSERs

type: any

author:
  flair_text: "NEWUSER"

body+title (includes-word):
  - "spam"
  - "scam"
  - "free crypto"

action: remove

---

# RULE 3 — Low quality title detection

type: submission

title (regex): '^[a-z]'

action: filter

---

# RULE 4 — Report risky low-karma promotions

type: submission

author:
  combined_karma: "< 20"

body+title (includes-word):
  - "giveaway"
  - "dm me"

action: report

---

# RULE 5 — Escalate repeatedly reported NEWUSERs

type: any

author:
  flair_text: "NEWUSER"

reports: 2

action: filter

---

# RULE 6 — Ban heavily reported WATCHLIST users

type: any

author:
  flair_text: "WATCHLIST"

reports: 5

action: remove

ban:
  duration: 7
  reason: "Repeated spam activity"

---

# RULE 7 — Move suspicious NEWUSERs to WATCHLIST

type: any

author:
  flair_text: "NEWUSER"

reports: 1

set_flair:
  text: "WATCHLIST"

modmail: |
  User moved to WATCHLIST after community reports.
`;

export const workflowSamples = [
  { id: 'starter', label: 'Starter Workflow', yaml: sampleYaml },
  { id: 'extended', label: 'Extended Moderation Flow', yaml: extendedWorkflowYaml },
] as const;

export type WorkflowSampleId = (typeof workflowSamples)[number]['id'];
