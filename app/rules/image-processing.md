# Image processing

Read this before adding a step that reads or changes images.

## Rules

- Write down each step, its input and its output before coding.
- Keep the original file. Save every result as a new one.
- Run heavy work away from the interface.
- Tell the user what to do when a photo cannot be used.

## Example prompt

> Resize parcel photos to 1280 pixels before upload. Keep the originals and do not block the interface.

## Example

```dart
import 'package:image/image.dart' as img;

Future<Uint8List> resizePhoto(Uint8List bytes) =>
    Isolate.run(() {
      final photo = img.decodeImage(bytes);
      if (photo == null) throw const FormatException('Not an image');
      if (photo.width <= 1280) return bytes;
      return img.encodeJpg(img.copyResize(photo, width: 1280));
    });
```
