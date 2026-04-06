import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/main.dart';

void main() {
  testWidgets('PearlHub app boots', (WidgetTester tester) async {
    await tester.pumpWidget(const PearlHubApp());
    expect(find.text('PearlHub Listings'), findsOneWidget);
  });
}
