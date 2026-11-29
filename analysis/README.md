# Analysis

This folder holds the data work behind Gradient Score: cleaning the data, exploring it with charts, and building the **Sustainable Finance Readiness Index**.

## What's in here

| File or folder | What it is |
|---|---|
| `gradient_score_analysis.ipynb` | The notebook. It does all the steps, from cleaning to the index |
| `cleaned_files/` | The cleaned data, one file per source |
| `country_master.csv` | All the cleaned data combined, one row per country, with index scores |
| `charts/` | The 7 charts used in the findings and the pitch |
| `insights.md` | The 10 key findings, explained in plain words |

## Data sources

- **World Bank Global Findex 2025:** who has an account, saves, borrows and pays digitally
- **IMF Financial Access Survey:** ATMs, bank branches and mobile money accounts
- **IMF climate indicators:** green bonds, environmental taxes and public renewable energy investment

## The Readiness Index

The index shows how ready each developing country is for finance that is both **inclusive** (people can use it) and **green** (it supports sustainability).

1. Each country is scored on 3 pillars: **Inclusion**, **Access** and **Green**.
2. Each indicator is turned into a rank from 0 to 100, so different measures can be compared fairly.
3. A pillar score is the average of its indicators. The readiness score is the average of the 3 pillars.
4. Countries are put in 4 groups: **Leaders**, **Lagging**, **Green but excluding** and **Inclusive but not green**.

Only low- and middle-income countries are scored (91 in total), because the project focuses on emerging markets.

## How to run it

Open `gradient_score_analysis.ipynb` and run all cells. You need Python with `pandas` and `matplotlib`. The charts download country flags, so you also need an internet connection.
