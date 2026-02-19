import SwiftUI

struct Todo: Identifiable, Codable {
    let id: String
    let title: String
    let completed: Bool
    let created_at: String
}

struct ContentView: View {
    @Binding var deepLinkTodoId: String?
    @State private var todos: [Todo] = []
    @State private var newTitle = ""
    @State private var errorMessage: String?
    @State private var isLoading = false

    private let service = TodoService()

    var body: some View {
        NavigationStack {
            VStack {
                if let error = errorMessage {
                    Text(error)
                        .foregroundColor(.red)
                        .padding(.horizontal)
                }

                HStack {
                    TextField("What needs to be done?", text: $newTitle)
                        .textFieldStyle(.roundedBorder)
                        .onSubmit { createTodo() }

                    Button("Add") { createTodo() }
                        .buttonStyle(.borderedProminent)
                        .disabled(newTitle.trimmingCharacters(in: .whitespaces).isEmpty)
                }
                .padding(.horizontal)

                List {
                    ForEach(todos) { todo in
                        HStack {
                            Image(systemName: todo.completed ? "checkmark.circle.fill" : "circle")
                                .foregroundColor(todo.completed ? .green : .gray)
                                .onTapGesture { toggleTodo(todo) }

                            Text(todo.title)
                                .strikethrough(todo.completed)
                                .foregroundColor(todo.completed ? .secondary : .primary)

                            Spacer()
                        }
                        .swipeActions(edge: .trailing) {
                            Button(role: .destructive) {
                                deleteTodo(todo)
                            } label: {
                                Label("Delete", systemImage: "trash")
                            }
                        }
                    }
                }
                .refreshable { await loadTodos() }
            }
            .navigationTitle("devenv-demo")
            .task { await loadTodos() }
        }
    }

    private func loadTodos() async {
        isLoading = true
        do {
            todos = try await service.fetchTodos()
            errorMessage = nil
        } catch {
            errorMessage = "Failed to load: \(error.localizedDescription)"
        }
        isLoading = false
    }

    private func createTodo() {
        let title = newTitle.trimmingCharacters(in: .whitespaces)
        guard !title.isEmpty else { return }

        Task {
            do {
                _ = try await service.createTodo(title: title)
                newTitle = ""
                await loadTodos()
            } catch {
                errorMessage = "Failed to create: \(error.localizedDescription)"
            }
        }
    }

    private func toggleTodo(_ todo: Todo) {
        Task {
            do {
                _ = try await service.toggleTodo(id: todo.id, completed: !todo.completed)
                await loadTodos()
            } catch {
                errorMessage = "Failed to update: \(error.localizedDescription)"
            }
        }
    }

    private func deleteTodo(_ todo: Todo) {
        Task {
            do {
                try await service.deleteTodo(id: todo.id)
                await loadTodos()
            } catch {
                errorMessage = "Failed to delete: \(error.localizedDescription)"
            }
        }
    }
}
