# Gradient Score: web app

This folder is the Gradient Score website (Next.js) and the Python function that runs the inclusion model on Vercel.

For what the project does, how it is deployed and how to run it, see the [main README](../README.md).

- `src/`: the website pages and components
- `api/py/predict.py`: the Vercel Python function that runs the model
- `api/py/_model/`: a copy of the model from `../model`, made automatically by `scripts/sync-model.mjs`
- `scripts/build-data.mjs`: builds the country data from `../analysis/country_master.csv`
- `data/country_master.csv`: the copy of the country file used on Vercel
