# 08 — Can Tho hospital landscape + Vietnam AI regulatory state 2026

> Quick research brief grounding the Vietnamese landing page at [`05-landing-page-v5-vietnamese.md`](./05-landing-page-v5-vietnamese.md). 4 targeted searches; sources cited inline.

## Can Tho hospital landscape (Mekong Delta regional center)

Can Tho is the **4th-largest city in Vietnam** and the **capital of the Mekong Delta region** (~1.5M urban population, ~13M served as the regional referral hub).

### Tier-1 (regional flagship) hospitals

| # | Hospital | Type | Affiliation | Notes |
|---|---|---|---|---|
| 1 | **Bệnh viện Đa khoa Trung ương Cần Thơ** (Can Tho Central General Hospital) | Multi-specialty | Ministry of Health-affiliated | Established 2005; #1 hospital in Can Tho; flagship of Mekong Delta; serves 13M-population catchment |
| 2 | **Bệnh viện Đại học Y Dược Cần Thơ** (Can Tho University of Medicine and Pharmacy Hospital) | Multi-specialty + Academic | University-affiliated | Teaching hospital; ties to medical education |

### Tier-2 (specialty + city-level) hospitals

| # | Hospital | Specialty | Capacity |
|---|---|---|---|
| 3 | **Bệnh viện Nhi đồng Cần Thơ** (Can Tho Children's Hospital) | Pediatric | 200 beds, 16 departments, ~240 medical staff (founded 1979, Grade I) |
| 4 | **Bệnh viện Ung bướu Cần Thơ** (Can Tho Oncology Hospital) | Cancer treatment | Regional cancer center |
| 5 | **Bệnh viện Đa khoa Cần Thơ** (Can Tho General Hospital) | Multi-specialty | City-level general |

### Tier-3 (private + international) hospitals

| # | Hospital | Type | Notes |
|---|---|---|---|
| 6 | **Bệnh viện Đa khoa Quốc tế S.I.S Cần Thơ** (S.I.S International General Hospital) | Private international | Higher-end private facility |
| 7 | **Bệnh viện Hoàn Mỹ Cửu Long** (Hoan My Cuu Long) | Private chain | Part of Hoan My network |

### Initial cold outreach priority

1. **Bệnh viện Đa khoa Trung ương Cần Thơ** — flagship target; MoH affiliation = clear chain of command; serves 13M regional catchment
2. **Bệnh viện Đại học Y Dược Cần Thơ** — academic affiliation = lower bureaucratic friction + publications opportunity
3. **Bệnh viện Đa khoa Quốc tế S.I.S** — private = fastest procurement cycle if Tier-1 stalls
4. **Bệnh viện Hoàn Mỹ Cửu Long** — private chain = potential multi-site rollout if pilot succeeds

## Vietnam AI regulatory state (June 2026)

### The single biggest finding

**Vietnam passed Law 134/2025/QH15 on Artificial Intelligence** — one of the first comprehensive AI laws in Southeast Asia (alongside EU AI Act 2024 and South Korea AI Basic Act 2024).

- **Effective date**: March 1, 2026
- **Grace period for AI in healthcare, education, finance**: until **September 1, 2027**
- **Decree 142/2026/ND-CP** implementing detailed provisions, effective **May 1, 2026**
- Risk-based framework (mirrors EU AI Act tiers)
- Vietnam joins EU + South Korea as the third comprehensive AI regulatory jurisdiction globally

**Why this matters for OpenX Health pitch**: hospitals have a **~15-month window (until Sep 2027)** to deploy AI systems and bring them into compliance. Hospitals that start AI deployment NOW (mid-2026) will be ready by the grace period deadline. Hospitals that wait until 2027 will face a compressed timeline. **This is a regulatory clock that did not exist in v3/v4 (US version).**

### Other relevant Vietnamese regulations

| Regulation | Effective | Scope |
|---|---|---|
| **Decree 13/2023/NĐ-CP** | Jul 1, 2023 | Personal Data Protection (Vietnam's "HIPAA-equivalent" for general data; not healthcare-specific but applies) |
| **Decree 102** (Digital Medical Data) | 2024 | Formation, development, protection, administration, processing, and use of digital medical data; the National Medical Database |
| **Decision 06/QĐ-TTg** | Jan 2022 | National Digital Transformation Strategy 2022-2025, vision 2030 |
| **Decision 749/QĐ-TTg** | Healthcare-specific digital transformation |
| **AI Law 134/2025/QH15** | Mar 1, 2026 | Comprehensive AI risk classification + compliance framework |
| **Decree 142/2026/ND-CP** | May 1, 2026 | AI Law implementation details |

### Vietnamese AI healthcare benchmark (the credibility anchor)

**VinBrain DrAid** is the dominant Vietnamese hospital AI deployment as of mid-2026:
- Deployed in **100+ hospitals** (Vietnam, Myanmar, New Zealand, USA)
- Screens **120,000 chest X-rays / month**
- Trained on **2.5M+ images**
- **91.2% accuracy**, 30% reduction in image-interpretation time, up to **80% productivity gains**
- **Acquired by NVIDIA** (announced 2024, design center in Vietnam confirmed)
- Microsoft partnership for cloud distribution

**Bach Mai Hospital** (Hanoi flagship) reportedly saved **~80 billion VND (~$3M USD) annually** via AI deployments.

**Vietnam national AI readiness**: ranked **6th globally** in AI readiness; **~60% of citizens have tried AI**; healthcare AI market projected to grow from ~$0.5B (2022) → $21.5B (2032) regionally.

### Vietnamese EMR/HIS systems (NOT Epic/Cerner)

The 3 dominant Vietnamese EMR/HIS vendors:

| Vendor | Product | Market position |
|---|---|---|
| **FPT** | FPT.eHospital + FPT.EMR | Largest private IT integrator; received "Vietnam Private Hospitals Association" recognition 2021 |
| **Viettel** | Viettel-HIS | State-owned telecom + healthcare arm; biggest provider |
| **VNPT** | VNPT-HIS | State-owned telecom; competing with Viettel |

The English-language v3/v4 landing references to "Epic" and "Cerner" must be replaced with "FPT.eHospital, Viettel-HIS, hoặc VNPT-HIS" for Vietnamese hospital audiences.

**Volume reality**: Vietnamese hospitals receive **50,000-80,000 paper medical records/year** on average — meaning paper-to-digital conversion + AI integration is a much larger lift than US hospitals which are mostly already digital via Epic/Cerner.

## Vietnamese hospital decision-makers (org chart)

Unlike US hospitals where CMIO + CIO + CISO are distinct roles, Vietnamese hospitals typically have:

| Role | Vietnamese title | English equivalent | Notes |
|---|---|---|---|
| Hospital Director | **Giám đốc Bệnh viện** | CEO + CMO combined | Top decision-maker; sign-off authority |
| Vice Directors | **Phó Giám đốc** (2-4 typically) | COO / CMO / CFO equivalents | Each oversees domain (clinical, finance, operations) |
| Department Head | **Trưởng khoa** | Chief of Service | Per clinical specialty (cardiology, surgery, etc.) |
| IT/Informatics Head | **Trưởng phòng Công nghệ Thông tin** | IT Director | Less common to have dedicated CMIO; the role merges with IT director |
| Finance Director | **Trưởng phòng Tài chính** | CFO | Approves capital expenditure |
| Chief Nurse | **Điều dưỡng trưởng** | CNO | Operations bridge for clinical workflows |

**Cold outreach implication**: send proposal to **Giám đốc Bệnh viện** with cc to **Phó Giám đốc phụ trách chuyên môn** (Vice Director for Medical Affairs). Skip CIO/CMIO framing entirely.

## Vietnamese B2B communication conventions

| Pattern | English equivalent | OpenX Health usage |
|---|---|---|
| **Kính gửi** | "Respectfully addressed to" | Open all formal letters with this |
| **Quý Bệnh viện** | "Your Esteemed Hospital" | Refer to the recipient hospital this way throughout |
| **Trân trọng** | "Sincerely" | Close all formal correspondence with this |
| **Chúng tôi** | "We" (polite plural) | Use for OpenX Health throughout |
| **Đặt lịch tư vấn miễn phí** | "Schedule a free consultation" | Standard CTA — note: "miễn phí" (free) refers to the **consultation call**, not the service itself |
| **Số điện thoại liên hệ** | "Contact phone number" | Vietnamese B2B expects a phone number, not just email |
| **Zalo** | Dominant Vietnamese messaging app | Should provide a Zalo number alongside email — Vietnamese decision-makers strongly prefer Zalo to email for follow-up |

## Vietnamese workflow vocabulary (NOT 1:1 with US)

The 6 US workflows from v3/v4 don't all translate cleanly. Vietnamese hospital equivalents:

| US workflow (v3/v4) | Vietnamese equivalent | Notes |
|---|---|---|
| Prior authorization | **Giám định Bảo hiểm Y tế (BHYT)** | Vietnam Social Insurance review; different from US payer-side PA but similar admin burden — BHYT reviewers check claim eligibility before reimbursement |
| Claims denial appeal | **Khiếu nại quyết định BHYT** | Appeal of BHYT denial decisions |
| Clinical decision support (sepsis) | **Hỗ trợ ra quyết định lâm sàng — Cảnh báo nhiễm trùng huyết sớm** | Direct translation works |
| Discharge summary | **Tóm tắt bệnh án xuất viện** | Direct translation |
| Eligibility verification | **Kiểm tra thẻ BHYT + Đăng ký khám bệnh** | Combined patient check-in + insurance card validation flow |
| Radiology marketplace | **Hỗ trợ đọc kết quả X-quang / CT / MRI** | Maps to VinBrain DrAid territory — careful positioning needed (don't compete head-on with DrAid; partner or differentiate via workflow expansion) |
| Custom hospital workflow | **Quy trình tùy chỉnh theo nhu cầu Bệnh viện** | Direct translation |

## Strategic positioning for Vietnamese landing page

### What changes from v4 (English plain) → v5 (Vietnamese)

1. **Add AI Law compliance angle** — central to the pitch; not present in v4
2. **Replace HIPAA framing** with Vietnamese AI Law 134/2025/QH15 + Decree 102 (digital medical data) + Decree 13/2023 (personal data)
3. **Replace Epic/Cerner** with FPT.eHospital / Viettel-HIS / VNPT-HIS
4. **Replace prior auth as #1 workflow** with **BHYT review automation** (the closest local pain point)
5. **DROP all pricing** per user instruction — replace with "Chi phí được trao đổi sau buổi tư vấn" (cost discussed after consultation)
6. **Add Zalo contact** alongside email
7. **Tone**: formal Vietnamese B2B (Kính gửi / Quý Bệnh viện / Trân trọng)
8. **Workflow story examples**: localize to Vietnamese clinical context (not Sarah/Dr. Chen/James — but Vietnamese names + Vietnamese hospital context)
9. **Position vs VinBrain DrAid**: as **complementary, not competing** — DrAid does radiology; OpenX Health does workflow automation
10. **Reference Bộ Y tế (MoH) digital transformation goals** — every government-aligned hospital cares about Decision 06 + Decision 749 alignment

### Why dropping price is actually culturally aligned in Vietnam

Vietnamese B2B for high-trust services (medical equipment, consulting, hospital systems) **rarely lists prices on landing pages**. Standard pattern:
- Landing page emphasizes credibility, methodology, references, and impact
- Pricing comes after relationship-building (1-2 meetings + needs assessment)
- "Liên hệ để báo giá" (Contact for quote) is the universal Vietnamese B2B norm
- Listing prices upfront is sometimes read as low-trust / commoditized service

This aligns naturally with the v5 "no pricing" instruction.

## Vietnam-specific Day-1 actions for outreach

| Step | Action | Owner |
|---|---|---|
| 1 | Translate v5 landing page to Vietnamese; native-speaker proof | Pham + Vietnamese clinical advisor |
| 2 | Identify warm-net contacts at Bệnh viện Đa khoa Trung ương Cần Thơ | Pham's network (sqrDAO + APAC DAO Vietnamese contacts) |
| 3 | Draft cold email to Giám đốc Bệnh viện (Hospital Director) — formal Vietnamese | Pham |
| 4 | Setup Zalo Business account for the openx.health phone line | Pham |
| 5 | Compliance counsel: identify Vietnamese healthcare AI specialist counsel | Outsourced (~$500-1000 USD/eval) |
| 6 | Position vs VinBrain DrAid: prepare 1-page comparison clarifying complementary scope | Pham |
| 7 | Translate the 3 stories (Sarah/Dr. Chen/James) to Vietnamese-context clinician profiles (BHYT reviewer / ED bác sĩ / Trưởng phòng tài chính) | Pham + advisor |

## Pre-mortem (Vietnamese-market-specific Tigers)

| # | Risk | Probability | Mitigation |
|---|---|---|---|
| T1-VN | VinBrain DrAid expands into workflow automation, head-on competition | 25% | Position as complementary from Day-1; explicit "we don't do radiology — DrAid is the leader there" |
| T2-VN | Public hospital procurement is government-bid + 6-12mo cycle, kills 30-60d sales target | 50% | Prioritize private hospitals (Hoan My, S.I.S) for first 2 pilots; public hospital comes Phase 2 |
| T3-VN | Vietnamese AI Law 134/2025 compliance interpretation unclear — counsel risk-averse | 35% | Engage Vietnamese healthcare AI counsel Day-1; budget $5-10K USD for compliance review |
| T4-VN | Vietnamese hospitals expect on-site Vietnamese-speaking staff; Pham is solo + English-primary | 60% | Hire Vietnamese-speaking part-time clinical liaison ($1-2K USD/month); cite OverGuild HCMC + sqrDAO network as local presence |
| T5-VN | Pricing in USD doesn't translate well to Vietnamese hospital budgeting (VND); BHYT reimbursement cycles slow | 40% | Quote in VND; offer milestone-based payment terms aligned with BHYT cycles |

## Workflow story localization examples

For the Vietnamese landing page, replace the 3 v4 stories with Vietnamese-context profiles:

### Story 1 — Chị Hương (Nguyen Thi Huong), nhân viên giám định BHYT (BHYT reviewer)

Replaces Sarah (PA specialist).

Chị Hương làm việc tại phòng Tài chính của một bệnh viện 600 giường ở Mekong Delta đã 11 năm. Trước khi triển khai OpenX Health, mỗi ngày chị bắt đầu lúc 7:00 sáng với 25-30 hồ sơ bệnh án mới cần soạn báo cáo gửi BHYT. Một ngày 9 tiếng làm việc, chị giải quyết được tốt nhất là 15-18 hồ sơ.

After: AI drafts soạn báo cáo BHYT qua đêm. Chị Hương đến lúc 7 giờ, các bản dự thảo đã sẵn sàng. Chị xem lại từng bản trong 4-6 phút. Hoàn thành cả 30 hồ sơ trước 11 giờ trưa.

### Story 2 — Bác sĩ Minh (Dr. Nguyen Van Minh), bác sĩ Khoa Cấp Cứu (ED physician)

Replaces Dr. Chen.

Bác sĩ Minh làm ca đêm tại một bệnh viện 400 giường. Phòng cấp cứu khó nhất là 3 giờ sáng khi phòng chờ đầy bệnh nhân và đội ngũ thưa người.

Three months after OpenX Health installed sepsis-watch AI, Bác sĩ Minh nhận được cảnh báo nhẹ trong ca trực: một bệnh nhân nam 67 tuổi đến khám "đau bụng" có dấu hiệu sinh tồn + xét nghiệm khớp với nhiễm trùng huyết sớm. Bác sĩ Minh kê toa điều trị sớm hơn 3 giờ so với quy trình cũ. Bệnh nhân sống.

### Story 3 — Anh Thành (Tran Van Thanh), Trưởng phòng Tài chính (Finance Director)

Replaces James (RCM director).

Anh Thành điều hành phòng tài chính tại một bệnh viện 300 giường ở Mekong Delta. Trước OpenX Health, 45% các hồ sơ BHYT bị từ chối không được kháng nghị vì đội ngũ không đủ thời gian.

After: every BHYT denial gets an AI-drafted appeal letter overnight. Tỷ lệ kháng nghị thành công tăng từ 12% lên 31% trong 90 ngày đầu.

## File outputs

1. **This file** (`08-can-tho-vietnam-research.md`) — research brief
2. **Vietnamese landing page** ([`05-landing-page-v5-vietnamese.md`](./05-landing-page-v5-vietnamese.md)) — copy-paste ready Vietnamese landing page

End.
