# Contributing

Thanks for your interest in *From Hello to Forever*. Contributions, issues, and
suggestions are welcome.

## Branches

- **`main`** holds the website (Next.js app) and is deployed to
  [hello2forever.vatsalyaaa.me](https://hello2forever.vatsalyaaa.me).
- **`implementation`** holds the paper's model as a standalone Python codebase.

Please open your pull request against the branch that matches your change.

## Working on the website (`main`)

```bash
npm install
cp .env.local.example .env.local   # add your Firebase web config to sign in
npm run dev                        # http://localhost:3000
npm run build                      # must pass before you open a PR
```

Model data for the figures is regenerated with
`python scripts/gen_model_data.py`.

## Working on the model (`implementation`)

```bash
cd implementation
pip install -r requirements.txt
python run.py            # reproduce the paper's numbers
pytest                   # the worked example is a regression test
```

If you change the model, keep `tests/` passing and update the expected summary
in the implementation README if the numbers move.

## Style

- Match the surrounding code: naming, formatting, and comment density.
- The project avoids em dashes in prose; please keep that consistent.
- Keep changes focused. Separate unrelated fixes into separate pull requests.
- Run the build (website) or the tests (model) before submitting.

## Pull requests

1. Fork the repo and create a branch from `main` or `implementation`.
2. Make your change with a clear, descriptive commit message.
3. Open a pull request describing what changed and why. Link any related issue.

## Ethics

This project models interpersonal relationships. Contributions must respect the
paper's ethics section: the model must not be used to score, surveil, or make
decisions about a real person without their consent, and contributions should
not enable or encourage such use.

## Code of conduct

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
