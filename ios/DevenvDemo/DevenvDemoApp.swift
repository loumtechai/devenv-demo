import SwiftUI

@main
struct DevenvDemoApp: App {
    @State private var deepLinkTodoId: String?

    var body: some Scene {
        WindowGroup {
            ContentView(deepLinkTodoId: $deepLinkTodoId)
                .onOpenURL { url in
                    // Handle devenvdemo:// URLs
                    if url.scheme == "devenvdemo" {
                        if let host = url.host, host == "todo",
                           let id = url.pathComponents.dropFirst().first {
                            deepLinkTodoId = id
                        }
                    }
                }
        }
    }
}
