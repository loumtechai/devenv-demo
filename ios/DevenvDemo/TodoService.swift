import Foundation

struct TodoService {
    private let baseURL: URL

    init(baseURL: URL = URL(string: "http://localhost:10000")!) {
        self.baseURL = baseURL
    }

    private func makeTraceparent() -> String {
        let traceId = UUID().uuidString.replacingOccurrences(of: "-", with: "").lowercased()
        let spanId = String(UUID().uuidString.replacingOccurrences(of: "-", with: "").prefix(16)).lowercased()
        return "00-\(traceId)-\(spanId)-01"
    }

    func fetchTodos() async throws -> [Todo] {
        var request = URLRequest(url: baseURL.appendingPathComponent("todos"))
        request.setValue(makeTraceparent(), forHTTPHeaderField: "traceparent")
        let (data, _) = try await URLSession.shared.data(for: request)
        return try JSONDecoder().decode([Todo].self, from: data)
    }

    func createTodo(title: String) async throws -> Todo {
        var request = URLRequest(url: baseURL.appendingPathComponent("todos"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(makeTraceparent(), forHTTPHeaderField: "traceparent")
        request.httpBody = try JSONEncoder().encode(["title": title])
        let (data, _) = try await URLSession.shared.data(for: request)
        return try JSONDecoder().decode(Todo.self, from: data)
    }

    func toggleTodo(id: String, completed: Bool) async throws -> Todo {
        var request = URLRequest(url: baseURL.appendingPathComponent("todos/\(id)"))
        request.httpMethod = "PATCH"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue(makeTraceparent(), forHTTPHeaderField: "traceparent")
        request.httpBody = try JSONEncoder().encode(["completed": completed])
        let (data, _) = try await URLSession.shared.data(for: request)
        return try JSONDecoder().decode(Todo.self, from: data)
    }

    func deleteTodo(id: String) async throws {
        var request = URLRequest(url: baseURL.appendingPathComponent("todos/\(id)"))
        request.httpMethod = "DELETE"
        request.setValue(makeTraceparent(), forHTTPHeaderField: "traceparent")
        let (_, _) = try await URLSession.shared.data(for: request)
    }
}
