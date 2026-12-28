# Clean Architecture

Read this before creating a feature folder.

## Rules

- Keep business rules in the domain layer, in plain Dart.
- Let presentation and data depend on domain, never the other way around.
- Define repository interfaces in domain and implement them in data.
- Convert API models to entities before they leave the data layer.

## Example prompt

> Create the orders feature with data, domain and presentation folders. Keep Flutter imports out of domain.

## Example

```dart
// features/orders/domain/get_orders.dart
abstract interface class OrdersRepository {
  Future<List<Order>> fetchOrders();
}

class GetOrders {
  const GetOrders(this._repository);

  final OrdersRepository _repository;

  Future<List<Order>> call() => _repository.fetchOrders();
}
```
