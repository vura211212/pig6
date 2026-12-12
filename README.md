# PIG 6 — Forest War (Android / GitHub)

Этот репозиторий упаковывает браузерную игру PIG 6 в Android-приложение с помощью **Capacitor**. В APK Three.js включается локально, поэтому игровой 3D-движок не загружается с CDN при запуске.

## Самый простой способ получить APK через GitHub

1. Создай новый пустой репозиторий на GitHub.
2. Загрузи **все файлы и папки** из этого архива в корень репозитория. Важно сохранить папку `.github/workflows`.
3. Открой вкладку **Actions** в GitHub и выбери workflow **Build PIG 6 APK**.
4. Нажми **Run workflow**. Сборка также запускается автоматически после push в ветку `main` или `master`.
5. Когда workflow завершится успешно, открой страницу запуска сборки и найди внизу раздел **Artifacts**.
6. Скачай `PIG-6-Android-debug-APK.zip`, распакуй архив и установи `app-debug.apk` на Android.

На телефоне может потребоваться разрешить установку приложений из браузера или файлового менеджера. Это **debug APK** для тестирования, не подписанный релиз для Google Play.

## Сборка локально

Нужны Node.js 20+, JDK 17 и Android Studio с установленным Android SDK.

```bash
npm install
npm run android:prepare
```

Открыть проект в Android Studio:

```bash
npm run android:open
```

Или собрать APK из терминала после подготовки:

```bash
cd android
./gradlew assembleDebug
```

APK появится здесь:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## Что находится в проекте

- `game/index.html` — исходная версия игры PIG 6.
- `scripts/build-web.mjs` — копирует игру в `www` и кладёт туда локальный Three.js.
- `scripts/prepare-android.mjs` — создаёт/синхронизирует Android-проект, включает альбомную ориентацию и полноэкранный режим.
- `capacitor.config.json` — идентификатор и имя приложения.
- `.github/workflows/build-android.yml` — автоматическая сборка APK в GitHub Actions.

## Настройки приложения

- Android application ID: `com.gloryk.pig6`
- Название: `PIG 6`
- Ориентация: альбомная (landscape), удобная для игры с экранными джойстиком и кнопками.
- Игровой интерфейс и Three.js упаковываются внутрь APK.

Чтобы изменить имя или идентификатор приложения, сначала измени `capacitor.config.json`. Для нового Android-проекта удали папку `android` и повторно выполни `npm run android:prepare`.

## Важное про публикацию

GitHub Actions выпускает debug APK для тестирования. Для публикации в Google Play нужен release build, собственный ключ подписи (keystore), защищённый пароль и настройка `signingConfig`. Не добавляй keystore или пароли в GitHub-репозиторий; используй GitHub Actions Secrets.
