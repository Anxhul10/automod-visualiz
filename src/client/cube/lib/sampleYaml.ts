export const sampleYaml = `---
# RULE 1

type: any

author:
  account_age: "< 3 days"

set_flair:
  text: "NEWUSER"

comment: |
  Welcome {{author}}!

---

# RULE 2

type: any

author:
  flair_text: "NEWUSER"

body+title (includes-word): ["spam", "scam", "free crypto"]

action: remove

---

# RULE 3

type: submission

title (regex): '^[a-z]'

action: filter

---

# RULE 4

type: submission

author:
  combined_karma: "< 20"

body+title (includes-word): ["giveaway", "dm me"]

action: report
`;
