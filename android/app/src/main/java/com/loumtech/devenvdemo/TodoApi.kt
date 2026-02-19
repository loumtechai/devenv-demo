package com.loumtech.devenvdemo

import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.util.UUID

class TodoApi {
    // 10.0.2.2 is the Android emulator alias for the host machine's localhost
    private val baseUrl = "http://10.0.2.2:10000"
    private val client = OkHttpClient()
    private val gson = Gson()
    private val jsonMedia = "application/json".toMediaType()

    private fun traceparent(): String {
        val traceId = UUID.randomUUID().toString().replace("-", "")
        val spanId = UUID.randomUUID().toString().replace("-", "").take(16)
        return "00-$traceId-$spanId-01"
    }

    suspend fun fetchTodos(): List<Todo> = withContext(Dispatchers.IO) {
        val request = Request.Builder()
            .url("$baseUrl/todos")
            .header("traceparent", traceparent())
            .build()
        val response = client.newCall(request).execute()
        val body = response.body?.string() ?: "[]"
        val type = object : TypeToken<List<Todo>>() {}.type
        gson.fromJson(body, type)
    }

    suspend fun createTodo(title: String): Todo = withContext(Dispatchers.IO) {
        val json = gson.toJson(mapOf("title" to title))
        val request = Request.Builder()
            .url("$baseUrl/todos")
            .header("traceparent", traceparent())
            .post(json.toRequestBody(jsonMedia))
            .build()
        val response = client.newCall(request).execute()
        gson.fromJson(response.body?.string(), Todo::class.java)
    }

    suspend fun toggleTodo(id: String, completed: Boolean): Todo = withContext(Dispatchers.IO) {
        val json = gson.toJson(mapOf("completed" to completed))
        val request = Request.Builder()
            .url("$baseUrl/todos/$id")
            .header("traceparent", traceparent())
            .patch(json.toRequestBody(jsonMedia))
            .build()
        val response = client.newCall(request).execute()
        gson.fromJson(response.body?.string(), Todo::class.java)
    }

    suspend fun deleteTodo(id: String): Unit = withContext(Dispatchers.IO) {
        val request = Request.Builder()
            .url("$baseUrl/todos/$id")
            .header("traceparent", traceparent())
            .delete()
            .build()
        client.newCall(request).execute()
    }
}
