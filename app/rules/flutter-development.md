# Flutter development

Read this before adding or changing a screen.

## Rules

- Keep feature state in a Cubit. Use BLoC when events need their own logic.
- Give every state its own class, so the screen cannot miss one.
- Do not call an API or a database from a widget.
- Test each state the Cubit can emit.

## Example prompt

> Add an orders screen with a Cubit. Cover the loading, success, empty and error states.

## Example

```dart
class OrdersCubit extends Cubit<OrdersState> {
  OrdersCubit(this._getOrders) : super(const OrdersLoading());

  final GetOrders _getOrders;

  Future<void> load() async {
    emit(const OrdersLoading());
    try {
      final orders = await _getOrders();
      emit(orders.isEmpty
          ? const OrdersEmpty()
          : OrdersLoaded(orders));
    } on OrdersException {
      emit(const OrdersFailure());
    }
  }
}
```
