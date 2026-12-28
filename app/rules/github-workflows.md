# GitHub workflows

Read this before opening a pull request.

## Rules

- Run the analyzer and the tests before opening a pull request.
- Keep each pull request to one change and explain why it is needed.
- Review the full diff before asking someone else to.
- Never merge while a check is failing.

## Example prompt

> Prepare a pull request for this branch. Run the checks first and list anything that still fails.

## Example

```yaml
name: checks
on: pull_request
jobs:
  flutter:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
      - run: flutter pub get
      - run: flutter analyze
      - run: flutter test
```
