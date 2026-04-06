# Flutter Runtime Configuration

This app uses compile-time environment values via `--dart-define`.

## Required
- `API_BASE_URL`

## Local example

```bash
flutter run --dart-define=API_BASE_URL=http://localhost:8000/api/v1
```

## Production example

```bash
flutter build apk --release --dart-define=API_BASE_URL=https://api.your-domain.com/api/v1
```
