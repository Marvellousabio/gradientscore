# Analysis: Sustainable Finance Readiness

Data analysis for Gradient Score, by Sharon (Team Gradient).

## What's here
- `Data Cleaning.ipynb`: cleaning, combining, charts and the Readiness Index
- `charts/`: all charts as PNG
- Output: `data/processed/country_master.csv`

## Data sources
- World Bank Global Findex 2025 (2024 survey)
- IMF Financial Access Survey
- IMF Climate Change Indicators: green bonds, environmental taxes
- IMF: public investment in renewable energy

## Charts
| File | Question it answers |
|---|---|
| chart_01_account_ownership_by_region | Where are people left out of finance? |
| chart_02_account_ownership_ghana_vs_nigeria | Is it improving, and is Nigeria keeping up? |
| chart_03a_account_gaps_by_region | Who is left out, globally? |
| chart_03b_account_gaps_nigeria | Who is left out in Nigeria? |
| chart_04_bank_vs_mobile_money | Do people get included through banks or mobile money? |
| chart_05_formal_vs_informal_borrowing | Can people get formal credit? |
| chart_06_readiness_scatter | Which countries are ready for inclusive, green finance? |

## Readiness Index: method
- 3 pillars: Inclusion, Access, Green (0-100 each)
- Each indicator converted to a percentile rank (handles outliers)
- Pillar = average of available indicators; readiness_score = equal average of the 3 pillars
- Countries missing a whole pillar: "Insufficient data"
- Groups use median Inclusion and median Green scores as cut-offs
- Only low- and middle-income economies are scored (high-income economies lack most inclusion indicators)
