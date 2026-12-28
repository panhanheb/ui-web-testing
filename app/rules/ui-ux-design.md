# UI/UX design

Read this before building or restyling a widget.

## Rules

- Take colors, text styles and spacing from the theme.
- Make every touch target at least 48 by 48.
- Keep the layout still when a screen changes state.
- Turn off decorative motion when the system asks for less.

## Example prompt

> Build an order card from our theme. Check it at 320 pixels wide and with large text.

## Example

```dart
final theme = Theme.of(context);
final reduceMotion = MediaQuery.disableAnimationsOf(context);

return AnimatedSwitcher(
  duration: reduceMotion
      ? Duration.zero
      : const Duration(milliseconds: 200),
  child: Text(
    order.status,
    key: ValueKey(order.status),
    style: theme.textTheme.labelLarge,
  ),
);
```
