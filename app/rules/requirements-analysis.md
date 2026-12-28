# Requirements analysis

Read this before planning a feature.

## Rules

- Write the user story and its acceptance criteria before any code.
- Describe the loading, success, empty and error states of every screen.
- List open questions. Do not guess a business rule.
- Leave out anything the request does not mention.

## Example prompt

> Write a user story for tracking an order. Include acceptance criteria for each screen state.

## Example

```md
As a customer, I want to follow my order
so that I know when to be home.

- Loading: show placeholders in the shape of the list.
- Success: show the newest order first.
- Empty: explain that there are no orders yet.
- Error: keep the message short and offer Retry.
```
