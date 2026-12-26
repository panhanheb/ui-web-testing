import { Bell, Image, KeyRound, Layers, PanelsTopLeft, Smartphone } from '@lucide/vue'

interface SkillSample {
  /** The skill to install. */
  id: string
  icon: typeof Smartphone
  /** For several samples of one skill. Without them, the card uses the skill's own title and summary. */
  title?: string
  summary?: string
  prompt: string
  files: string[]
  code: string
}

// Up to four examples for each repository in agentSkills.ts. The code comes from the skills,
// shortened and wrapped to fit. It shows the first file in `files`.
export const skillSamples: Record<string, SkillSample[]> = { 'panhanheb/myskill': [
  {
    id: 'flutter-development',
    icon: Smartphone,
    prompt: 'Add an orders screen with Riverpod, a refresh action and widget tests.',
    files: ['orders_controller.dart', 'orders_screen.dart', 'orders_screen_test.dart'],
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
    id: 'flutter-environment-flavors',
    icon: Layers,
    prompt: 'Set up SIT, UAT, PREPROD and PROD flavors, each with its own API URL and app name.',
    files: ['env_sit.dart', 'flavor_sit.dart', 'main_sit.dart'],
    code: `/// SIT: system integration testing.
const EnvConfig sitEnv = EnvConfig(
  environment: AppEnvironment.sit,
  apiBaseUrl: 'https://api-sit.example.com',
  connectTimeout: Duration(seconds: 15),
  receiveTimeout: Duration(seconds: 30),
  features: FeatureFlags(
    showEnvironmentBanner: true,
    enableDebugTools: true,
    enableAnalytics: false,
  ),
);`,
  },
  {
    id: 'image-processing',
    icon: Image,
    prompt: 'Find the largest object in input.jpg and crop the image to it. Keep the original file.',
    files: ['crop.py', 'output/crop.jpg'],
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
    icon: PanelsTopLeft,
    prompt: 'Add an API route that returns an order by ID. Validate the ID and return 404 if there is no match.',
    files: ['[id].get.ts', 'orders.ts'],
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
], 'MrVannet/skills': [
  {
    id: 'flutter-project-structure',
    icon: Smartphone,
    title: 'App structure',
    summary: 'Start with feature folders for splash, login and home, in English and Khmer.',
    prompt: 'Create a Flutter app with splash, login and home screens in English and Khmer.',
    files: ['home_view_model_cubit.dart', 'home_screen.dart', 'login_screen.dart'],
    code: `class HomeViewModelCubit extends Cubit<HomeViewModelState> {
  Future<void> changeLanguage(String code) async {
    if (code != 'en' && code != 'km') return;
    emit(HomeViewModelState.changingLanguage);
    try {
      await _setLanguage(code);
      emit(HomeViewModelState.idle);
    } catch (_) {
      emit(HomeViewModelState.failure);
    }
  }
}`,
  },
  {
    id: 'flutter-project-structure',
    icon: Layers,
    title: 'Build flavors',
    summary: 'Keep SIT, UAT, PreProd and Prod apart on Android and iOS.',
    prompt: 'Add SIT, UAT, PreProd and Prod flavors for Android and iOS.',
    files: ['sit_config.json', 'main_sit.dart', 'build.gradle.kts'],
    code: `{
  "host": "https://sit-api.example.com/",
  "root_api": "https://sit-api.example.com/api/",
  "env_key": "sit",
  "fcm_enabled": false,
  "firebase_project_id": "",
  "firebase_android_app_id": "",
  "firebase_ios_app_id": ""
}`,
  },
  {
    id: 'flutter-project-structure',
    icon: Bell,
    title: 'Push notifications',
    summary: 'Connect Firebase Cloud Messaging and ask for permission after sign-in.',
    prompt: 'Set up push notifications with Firebase. Ask for permission after the user signs in.',
    files: ['fcm_service.dart', 'push_message.dart', 'main.dart'],
    code: `Future<bool> requestPermission() async {
  final settings = await _messaging.requestPermission();
  final allowed =
      settings.authorizationStatus ==
          AuthorizationStatus.authorized ||
      settings.authorizationStatus ==
          AuthorizationStatus.provisional;
  if (allowed) await _messaging.setAutoInitEnabled(true);
  return allowed;
}`,
  },
  {
    id: 'flutter-project-structure',
    icon: KeyRound,
    title: 'Token refresh',
    summary: 'Renew an expired session once, even when several requests fail together.',
    prompt: 'Refresh the access token after a 401 and retry the request. Log out if the refresh is rejected.',
    files: ['token_refresh_service.dart', 'token_refresh_model.dart', 'token_refresh_test.dart'],
    code: `switch (result) {
  case TokenRefreshRejected():
    await reject(rejected, onExpired);
    return null;
  case TokenRefreshUnavailable():
    return null;
  case TokenRefreshed(:final tokens):
    if (!tokens.isValid) return null;
    return SecureStorageService
        .rotateIfCurrent(rejected, tokens);
}`,
  },
] }

const syntax = new RegExp([
  String.raw`(?<comment>\/\/.*|#.*)`,
  String.raw`(?<string>'[^']*'|"[^"]*")`,
  String.raw`(?<keyword>@\w+|\b(?:class|extends|async|await|const|export|default|if|throw|return|import|void|final|switch|case|try|catch|null|true|false)\b)`,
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
