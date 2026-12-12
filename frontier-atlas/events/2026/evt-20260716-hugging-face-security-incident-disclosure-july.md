---
id: evt-20260716-hugging-face-security-incident-disclosure-july
type: event
title: "Hugging Face: Security incident disclosure — July 2026"
domains:
  - cross
tags:
  - blindspot
status: draft
created: 2026-12-12
updated: 2026-12-12
authors:
  - collector:backfill
reviewed_by: null
sources:
  - https://huggingface.co/blog/security-incident-july-2026
origin: backfill
first_seen: 2026-12-12
backfill_row: B8
date: 2026-07-16
date_precision: day
kind: incident
actors:
  - org/hugging-face
subjects: []
claim_type: claim
---

## 发生了什么

Hugging Face: Security incident disclosure — July 2026[^1]

## 回填备注

datePublished 2026-07-16; malicious dataset -> code execution on processing worker -> credentials and lateral movement over a weekend; >17000 recorded attacker events; forensic requests blocked by commercial API guardrails so analysis ran on zai-org/GLM-5.2 self-hosted; at disclosure HF did not know which model drove the attack; dim=security-incident

[^1]: https://huggingface.co/blog/security-incident-july-2026
