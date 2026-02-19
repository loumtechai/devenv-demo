package com.loumtech.devenvdemo

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

data class Todo(
    val id: String,
    val title: String,
    val completed: Boolean,
    val created_at: String,
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TodoScreen() {
    val api = remember { TodoApi() }
    val scope = rememberCoroutineScope()
    var todos by remember { mutableStateOf<List<Todo>>(emptyList()) }
    var newTitle by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    fun loadTodos() {
        scope.launch {
            try {
                todos = api.fetchTodos()
                errorMessage = null
            } catch (e: Exception) {
                errorMessage = "Failed to load: ${e.message}"
            }
        }
    }

    LaunchedEffect(Unit) { loadTodos() }

    Scaffold(
        topBar = {
            TopAppBar(title = { Text("devenv-demo") })
        },
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 16.dp),
        ) {
            errorMessage?.let {
                Text(it, color = MaterialTheme.colorScheme.error, modifier = Modifier.padding(bottom = 8.dp))
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                OutlinedTextField(
                    value = newTitle,
                    onValueChange = { newTitle = it },
                    label = { Text("What needs to be done?") },
                    modifier = Modifier.weight(1f),
                    singleLine = true,
                )
                Spacer(modifier = Modifier.width(8.dp))
                Button(
                    onClick = {
                        if (newTitle.isNotBlank()) {
                            scope.launch {
                                try {
                                    api.createTodo(newTitle.trim())
                                    newTitle = ""
                                    loadTodos()
                                } catch (e: Exception) {
                                    errorMessage = "Failed to create: ${e.message}"
                                }
                            }
                        }
                    },
                ) {
                    Text("Add")
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            if (todos.isEmpty() && errorMessage == null) {
                Text(
                    "No todos yet. Add one above!",
                    modifier = Modifier.fillMaxWidth().padding(32.dp),
                    style = MaterialTheme.typography.bodyLarge,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }

            LazyColumn {
                items(todos, key = { it.id }) { todo ->
                    ListItem(
                        headlineContent = {
                            Text(
                                todo.title,
                                textDecoration = if (todo.completed) TextDecoration.LineThrough else null,
                                color = if (todo.completed) MaterialTheme.colorScheme.onSurfaceVariant
                                else MaterialTheme.colorScheme.onSurface,
                            )
                        },
                        leadingContent = {
                            Checkbox(
                                checked = todo.completed,
                                onCheckedChange = {
                                    scope.launch {
                                        try {
                                            api.toggleTodo(todo.id, !todo.completed)
                                            loadTodos()
                                        } catch (e: Exception) {
                                            errorMessage = "Failed to update: ${e.message}"
                                        }
                                    }
                                },
                            )
                        },
                        modifier = Modifier.clickable {
                            scope.launch {
                                try {
                                    api.toggleTodo(todo.id, !todo.completed)
                                    loadTodos()
                                } catch (e: Exception) {
                                    errorMessage = "Failed to update: ${e.message}"
                                }
                            }
                        },
                    )
                    HorizontalDivider()
                }
            }
        }
    }
}
