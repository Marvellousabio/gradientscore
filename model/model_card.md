# Model Card: Gradient Score (v1)

## What this model does

Many people around the world still don't have a bank account or a mobile money account. Our model looks at a person's basic details and guesses how likely they are to have one.

It doesn't stop at a number. It also tells you the three biggest reasons behind that guess, in plain words. For example: "Does not use the internet" or "Does not own a mobile phone."

We built it for fintech companies and policymakers. It helps them see who is being left out, and why, so they can reach those people.

## The data we used

We used the **Global Findex 2025** survey from the World Bank. The survey was done in 2024.

- It covers **144,090 adults** (aged 15 and above) in **140 countries**.
- About **74%** of them have an account.
- Each person in the survey "stands for" a certain number of real people in their country. We took this into account, so our results reflect real populations and not just the people who happened to be surveyed.

## What the model looks at

For each person, the model looks at nine things:

1. Their country
2. Their age
3. Their gender
4. Their level of education
5. Their income group (compared to other people in their country)
6. Whether they work or are looking for work
7. Whether they live in a town or a village
8. Whether they use the internet
9. Whether they own a mobile phone

**What we left out on purpose:** the survey also asks things like "Do you save money in a bank?" or "Did you borrow from a bank?" We did not use these. You can only do those things if you already have an account, so using them would be like giving the model the answer before the test.

**Missing answers:** some people skipped some questions. We kept them in instead of deleting them. If we had deleted them, we would have lost every person from China and Lesotho.

## How we built it

We trained two models and compared them:

- **A simple model** (logistic regression). This was our starting point, the score to beat.
- **Our main model** (LightGBM). It builds hundreds of small decision trees, and each new tree learns from the mistakes of the ones before it.

We trained both on 80% of the people. We kept the other 20% hidden, then tested both models on those hidden people to see how well they really work.

## How well it works

| | Simple model | Our model |
|---|---|---|
| ROC-AUC (our main score) | 0.870 | **0.885** |
| F1 score | 0.869 | **0.878** |
| Accuracy | 80.9% | **82.3%** |

**What ROC-AUC means:** pick one person who has an account and one who doesn't. Our model will correctly say which is which about 88 or 89 times out of 100. Guessing at random would get it right only 50 times out of 100.

### Does it work everywhere?

A model can look good on average but fail in poorer regions. So we checked each region separately.

| Region | People with an account | ROC-AUC |
|---|---|---|
| Europe & Central Asia | 72% | 0.825 |
| South Asia | 66% | 0.828 |
| Middle East & North Africa | 43% | 0.829 |
| Sub-Saharan Africa | 56% | 0.832 |
| Latin America & Caribbean | 59% | 0.833 |
| East Asia & Pacific | 73% | 0.886 |
| High-income countries | 92% | 0.890 |
| *Nigeria* | | *0.894* |

The model works well in every region, including the ones where the most people are left out.

Most regions score a little lower than the overall 0.885. That's expected. Within one region, countries are more alike, so the model has to depend more on personal details and less on which country someone is from. East Asia & Pacific and the high-income countries score slightly higher.

## What we learned: why people are left out

We used a method called SHAP to see which factors matter most. Here they are, from most to least important:

1. **Country.** This matters far more than anything else, about three and a half times more than the next factor. Two people with the same life can have very different chances just because they live in different countries.
2. **Internet use.** People who don't use the internet are much less likely to have an account.
3. **Education.** The more education, the higher the chance. University education gives the biggest boost.
4. **Having work.** People who work or look for work are more likely to have an account.
5. **Age.** The youngest adults are the most left out.
6. **Income.** Richer people are more likely to have an account.
7. **Owning a phone.** Only about 1 in 10 people has no phone. But for those people, not having one is one of the biggest barriers of all.
8. **Gender.** Women are a little less likely to have an account than men, even when they have the same income, education and work.
9. **Town or village.** This barely matters once we know everything else. The gap between towns and villages is mostly explained by internet, income and education.

## What the model can't do

- **It shows links, not causes.** For example, it shows that internet use and having an account go together. It does not prove that giving someone internet access will get them an account.
- **It's one snapshot in time.** The data comes from one survey year, so it can't show how things are changing.
- **Small samples per country.** Most countries have only about 1,000 people in the survey, so results for a single country are less certain than results for a whole region.
- **People's own answers.** The survey relies on what people say, and people can make mistakes.
- **It is not a credit score.** It guesses whether someone is likely to have an account. It says nothing about whether they will repay a loan. **It must never be used to decide who gets a loan.**

## Using it fairly

The model uses details like gender, age and income. We use them to **find the people being left out and understand what's holding them back**, not to turn anyone away. The goal is to help companies and governments design products and policies that bring these people in.

## Files

| File | What it is |
|---|---|
| `model.joblib` | The trained model |
| `predict.py` | The code the app calls to get a prediction and its reasons |
| `feature_config.json` | The list of countries and the allowed answers for each question |
| `test_profiles.json` | Five example people with the answers the model should give |
| `requirements.txt` | The exact software versions needed to run the model |

*Team Gradient · 10Alytics Global Hackathon 2026 · Finance Track*
