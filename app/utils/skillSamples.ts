// Excerpts from the SKILL.md files in panhanheb/myskill, wrapped to fit the preview.
export const skillSamples = [
  {
    id: 'flutter-development',
    file: 'orders_controller.dart',
    code: `@riverpod
class OrdersController extends _$OrdersController {
  @override
  Future<List<Order>> build() =>
      ref.watch(ordersRepositoryProvider).fetchOrders();

  Future<void> refresh() async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() =>
        ref.read(ordersRepositoryProvider).fetchOrders());
  }
}`,
  },
  {
    id: 'image-processing',
    file: 'crop.py',
    code: `import cv2

img = cv2.imread("input.jpg")  # BGR uint8
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
blur = cv2.GaussianBlur(gray, (5, 5), 0)
_, mask = cv2.threshold(blur, 0, 255,
    cv2.THRESH_BINARY + cv2.THRESH_OTSU)
contours, _ = cv2.findContours(mask,
    cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
largest = max(contours, key=cv2.contourArea)
x, y, w, h = cv2.boundingRect(largest)
crop = img[y:y + h, x:x + w]`,
  },
  {
    id: 'nuxt-development',
    file: '[id].get.ts',
    code: `// server/api/orders/[id].get.ts
export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(
    event, Params.parse)
  const order = await findOrder(id)
  if (!order) throw createError({
    statusCode: 404,
    statusMessage: 'Order not found',
  })
  return order
})`,
  },
]

const syntax = new RegExp([
  String.raw`(?<comment>\/\/.*|#.*)`,
  String.raw`(?<string>'[^']*'|"[^"]*")`,
  String.raw`(?<keyword>@\w+|\b(?:class|extends|async|await|const|export|default|if|throw|return|import|void)\b)`,
  String.raw`(?<number>\b\d+\b)`,
  String.raw`(?<type>\b_?\$?[A-Z]\w*)`,
  String.raw`(?<call>\b[a-z]\w*(?=\())`,
].join('|'), 'g')

/** Split one line into colored pieces, keeping the text between matches. */
export function highlight(line: string) {
  const tokens: { text: string, kind?: string }[] = []
  let end = 0
  for (const match of line.matchAll(syntax)) {
    if (match.index > end) tokens.push({ text: line.slice(end, match.index) })
    const kind = Object.entries(match.groups ?? {}).find(([, value]) => value !== undefined)?.[0]
    tokens.push({ text: match[0], kind })
    end = match.index + match[0].length
  }
  if (end < line.length) tokens.push({ text: line.slice(end) })
  return tokens
}
