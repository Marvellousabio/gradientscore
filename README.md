# Gradient Score

**See who is left out of formal finance, why, and where inclusive green finance can grow.**

🔗 **Live app:** [gradientscore.vercel.app](https://gradientscore.vercel.app)

*Team Gradient · 10Alytics Global Hackathon 2026 · Finance Track · SDG 12*

---

## The problem

About **1.3 billion adults** in the world still have no bank account or mobile money account. Most of them live in developing countries. Nigeria alone has more than 48 million.

This matters for SDG 12 (Responsible Consumption and Production). Money shapes how people produce and consume. A farmer who can get a small loan can buy a solar pump instead of a diesel one. A shop owner with savings can buy stock in bulk and waste less. But you can't offer green loans or green savings to someone who is outside the financial system.

So before fintechs can push responsible production and consumption, they need to answer three questions:

1. **Who** is left out of formal finance?
2. **Why** are they left out?
3. **Where** is a country ready for finance that is both inclusive and green?

Gradient Score answers all three.

## What it does

**1. Check a profile.** Describe a type of person: their country, age, gender, education, income group, work, phone, internet, and whether they live in a town or a village. The app tells you how likely they are to have a financial account, and the three biggest reasons why, in plain words.

> *Example: a 24-year-old woman in Nigeria with secondary education, a job and a phone, but no internet, has a **53%** chance. The biggest thing holding her back is not using the internet. With internet access, the model's estimate rises to **88%**.*

It also shows what would change her chances most, and how the same person would do in another country.

**2. Explore countries.** We built a **Sustainable Finance Readiness Index** that scores 91 developing countries from 0 to 100 on three things:

| Pillar | What it measures |
|---|---|
| **Inclusion** | How many adults have accounts, pay digitally, save and borrow formally |
| **Access** | Bank branches, ATMs and mobile money agents for every 100,000 adults |
| **Green finance** | Green bonds, environmental taxes and public investment in renewable energy |

Each country falls into one of four groups, based on its Inclusion and Green scores:

| Group | Meaning | Countries |
|---|---|---|
| **Leaders** | High inclusion and high green finance | 27 |
| **Inclusive but not green** | Many people have accounts, but little green finance | 19 |
| **Green but excluding** | Green finance exists, but many people are left out | 19 |
| **Lagging** | Low on both | 26 |

The groups use only the Inclusion and Green pillars. The overall score also includes Access. High-income countries are not scored, because the index is built for developing markets. Two countries (Kosovo, and West Bank and Gaza) don't have enough data.

**3. Read the insights.** Three short stories behind the numbers: who has no account, the gender gap, and which countries lead on both.

## Who it's for

- **Fintech product and lending teams:** to see which groups they are missing, what is holding those people back, and which markets to enter first.
- **Policymakers and regulators:** to see where inclusion is weak, where green finance is lagging, and what drives both.

## The impact

Our index points to two large, clear opportunities:

- **405 million adults with no account** live in the 19 "Green but excluding" countries. Green finance already exists there, but these people can't reach it. The biggest are Pakistan (113 million), Indonesia (92 million), Mexico (46 million), Egypt (44 million) and the Philippines (41 million). **The job here is to bring people in.**
- **396 million adults who already have an account** live in the 19 "Inclusive but not green" countries. The financial channels are already there, but green products are missing. **Nigeria alone has 84 million of them.** A fintech could start offering solar pay-as-you-go loans, green savings and efficiency loans for small businesses through accounts people already use.

A lender or regulator using Gradient Score could track:

- the number of previously excluded people who open an account
- the number and value of green loans given out
- the share of a lender's portfolio going to resource-efficient businesses
- the energy, fuel or waste saved by projects funded with green loans

These are measures to track over time, not results we have already achieved.

## How well the model works

We trained it on the **Global Findex 2025** survey: **144,090 adults in 140 countries**. We tested it on 20% of people it never saw during training.

| Measure | Simple model (baseline) | Our model (LightGBM) |
|---|---|---|
| ROC-AUC | 0.870 | **0.885** |
| F1 score | 0.869 | **0.878** |
| Accuracy | 80.9% | **82.3%** |

In plain words: if you pick one person who has an account and one who doesn't, our model correctly says which is which about 88 or 89 times out of 100.

We also checked it region by region, so it isn't only good for rich countries. It scores between 0.825 and 0.890 in every region. Nigeria on its own scores 0.894.

**What matters most (from SHAP):**

1. **Country.** By far the biggest factor, about 3.5 times bigger than any other. Where you live matters more than anything about you.
2. **Internet use**
3. **Education**
4. **Being in the workforce**
5. **Age.** The youngest adults are the most left out.
6. **Income**
7. **Owning a phone.** Only about 1 in 10 people has no phone, but for them it is one of the biggest barriers.
8. **Gender.** Women are a little less likely to have an account, even with the same income, education and work.
9. **Town or village.** It barely matters once we know everything else.

## How it works

```
Global Findex 2025 survey  ─►  LightGBM model + SHAP  ─►  Python function on Vercel  ─┐
(144,090 adults)                (predicts and explains)                                 ├─►  Web app
Findex country data + IMF  ─►  Readiness Index        ─►  country_master.csv        ─┘    (Next.js)
```

1. **Data.** Individual survey answers from Global Findex 2025 for the model. Country-level Findex data plus IMF access and climate data for the index.
2. **Model.** LightGBM predicts whether a person has an account. SHAP turns each prediction into three plain-English reasons.
3. **Index.** Each indicator is scaled from 0 to 100, averaged within its pillar, and the three pillars are averaged into one score.
4. **App.** A Next.js website. The model runs as a Python function on Vercel. Every prediction comes from the real trained model.

## What's in this repo

| Folder | What's inside | Built by |
|---|---|---|
| [`notebooks/`](notebooks/) | `01_inclusion_model.ipynb`: the full model build, from loading data to testing the final package. Every step has a short note. | Yusuf |
| [`model/`](model/) | The trained model, `predict.py` (the function the app calls), test cases, and the [model card](model/model_card.md) | Yusuf |
| [`analysis/`](analysis/) | `gradient_score_analysis.ipynb`, the finished index (`country_master.csv`), the cleaned source files, 7 charts, and [`insights.md`](analysis/insights.md) with our 10 key findings | Sharon |
| [`app/`](app/) | The web app (Next.js) and the Python function that runs the model on Vercel | Marvellous |

## How it is deployed

The app is hosted on **Vercel**, with `app/` as the project root.

- The website is built with **Next.js**.
- The model runs as a **Vercel Python function** at `app/api/py/predict.py`. It loads the model once, then reuses it for every request.
- When the site is built, two scripts run automatically:
  - `scripts/sync-model.mjs` copies the latest model from `model/` into the app.
  - `scripts/build-data.mjs` reads `analysis/country_master.csv` and builds the country data for the Explorer and the Home page.
- LightGBM needs a system library (`libgomp`) that Vercel's Python environment doesn't include, so we ship a copy in `app/api/py/_lib/`.
- If the model is still starting up, the app says so and asks the user to try again. It never shows made-up numbers.

**To update the model or the index:** replace the files in `model/` or `analysis/country_master.csv`, push to GitHub, and Vercel rebuilds the site automatically.

## Run it on your own computer

You need **Node.js 20.11 or newer** and **Python 3.11 or newer**.

```bash
# 1. Get the code
git clone https://github.com/Marvellousabio/gradientscore.git
cd gradientscore

# 2. Set up the model (Python)
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r model/requirements.txt

# 3. Start the model on http://localhost:8000
cd app
python api/py/predict.py

# 4. In a second terminal, start the website
cd gradientscore/app
echo "PREDICT_URL=http://localhost:8000" > .env.local
npm install
npm run dev
```

Then open **http://localhost:3000**.

To test the model alone, without the website:

```bash
cd model
python predict.py
```

## Data sources

- **World Bank, Global Findex 2025.** Individual-level microdata (survey done in 2024) and country-level data. The microdata file is too large for GitHub. Download it free from the [World Bank Microdata Library](https://microdata.worldbank.org).
- **IMF Financial Access Survey.** Bank branches, ATMs, mobile money agents and accounts.
- **IMF climate data.** Green bonds, environmentally related taxes and public investment in renewable energy.

## Limits, and how to use it fairly

- **It shows links, not causes.** Internet use and having an account go together. That doesn't prove that giving someone internet will get them an account. The same goes for "What would help most".
- **One snapshot in time.** The data comes from one survey year.
- **About 1,000 people per country.** Results for a single country are less certain than results for a whole region.
- **Green finance data is patchy.** It's the least certain of the three pillars.
- **It is not a credit score.** It estimates whether someone is likely to have an account. It says nothing about whether they would repay a loan. **It must never be used to decide who gets a loan.**

We use details like gender, age and income to **find the people being left out and understand what's holding them back**, never to turn anyone away.

## Team Gradient

| Name | Role |
|---|---|
| **Yusuf Barika-Bodunrin** | Machine learning: the inclusion model, SHAP explanations and model package |
| **Sharon Nwajiaku** | Data analysis: the Readiness Index, charts and insights |
| **Marvellous Ogunleke** | Software engineering: the web app and deployment |

