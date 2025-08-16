# 后端集成使用示例

## 快速开始

### 1. 替换现有Store

将 `src/stores/timeTracker.ts` 替换为 `src/stores/timeTrackerWithAPI.ts` 的内容，或者直接使用新的store：

```typescript
// 在组件中使用
import { useTimeTrackerStoreWithAPI } from '@/stores/timeTrackerWithAPI'

const store = useTimeTrackerStoreWithAPI()
```

### 2. 配置后端地址

修改 `src/api/config.ts` 中的 `API_BASE_URL`：

```typescript
export const API_BASE_URL = 'http://localhost:8080' // 你的后端地址
```

### 3. 在组件中使用（以CategoryManager为例）

```vue
<template>
  <div class="category-manager">
    <!-- 加载状态 -->
    <div v-if="store.loading" class="loading">
      加载中...
    </div>
    
    <!-- 错误提示 -->
    <div v-if="store.error" class="error">
      {{ store.error }}
      <button @click="store.clearError()">关闭</button>
    </div>
    
    <!-- 原有的分类管理界面 -->
    <div v-else>
      <!-- 你的现有代码 -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTimeTrackerStoreWithAPI } from '@/stores/timeTrackerWithAPI'

const store = useTimeTrackerStoreWithAPI()

// 组件挂载时加载数据
onMounted(async () => {
  await store.loadInitialData()
})

// 添加分类的处理函数
const handleAddCategory = async (name: string, description?: string) => {
  try {
    await store.addCategory(name, description)
    // 成功后的处理，比如清空表单
  } catch (error) {
    // 错误已经在store中处理了，这里可以做额外的UI处理
    console.error('添加分类失败:', error)
  }
}
</script>
```

## 后端Controller接口规范

### 分类相关接口

```java
// GET /api/categories - 获取所有分类
@GetMapping("/categories")
public List<Category> getCategories() {
    return categoryService.findAll();
}

// POST /api/categories - 创建分类
@PostMapping("/categories")
public Category createCategory(@RequestBody CreateCategoryRequest request) {
    return categoryService.create(request.getName(), request.getDescription());
}

// PUT /api/categories/{id} - 更新分类
@PutMapping("/categories/{id}")
public Category updateCategory(@PathVariable String id, @RequestBody UpdateCategoryRequest request) {
    return categoryService.update(id, request.getName(), request.getDescription());
}

// DELETE /api/categories/{id} - 删除分类
@DeleteMapping("/categories/{id}")
public void deleteCategory(@PathVariable String id) {
    categoryService.delete(id);
}
```

### 项目相关接口

```java
// GET /api/projects - 获取所有项目
@GetMapping("/projects")
public List<Project> getProjects() {
    return projectService.findAll();
}

// POST /api/projects - 创建项目
@PostMapping("/projects")
public Project createProject(@RequestBody CreateProjectRequest request) {
    return projectService.create(
        request.getName(), 
        request.getCategoryId(), 
        request.getDescription()
    );
}
```

### 时间记录相关接口

```java
// GET /api/time-records - 获取所有时间记录
@GetMapping("/time-records")
public List<TimeRecord> getTimeRecords() {
    return timeRecordService.findAll();
}

// POST /api/time-records/start - 开始计时
@PostMapping("/time-records/start")
public TimeRecord startTimer(@RequestBody StartTimerRequest request) {
    return timeRecordService.startTimer(
        request.getProjectId(),
        LocalDateTime.parse(request.getStartTime())
    );
}

// PUT /api/time-records/{id}/stop - 停止计时
@PutMapping("/time-records/{id}/stop")
public TimeRecord stopTimer(@PathVariable String id, @RequestBody StopTimerRequest request) {
    return timeRecordService.stopTimer(
        id,
        LocalDateTime.parse(request.getEndTime())
    );
}
```

## 数据模型示例

### Java实体类

```java
// Category.java
@Entity
public class Category {
    @Id
    private String id;
    private String name;
    private String description;
    private LocalDateTime createdAt;
    
    // getters and setters
}

// Project.java
@Entity
public class Project {
    @Id
    private String id;
    private String name;
    private String description;
    private String categoryId;
    private LocalDateTime createdAt;
    
    // getters and setters
}

// TimeRecord.java
@Entity
public class TimeRecord {
    @Id
    private String id;
    private String projectId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Boolean isActive;
    
    // getters and setters
}
```

### 请求DTO

```java
// CreateCategoryRequest.java
public class CreateCategoryRequest {
    private String name;
    private String description;
    
    // getters and setters
}

// StartTimerRequest.java
public class StartTimerRequest {
    private String projectId;
    private String startTime; // ISO 8601 格式
    
    // getters and setters
}
```

## 错误处理

### 后端错误响应格式建议

```java
@ControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(EntityNotFoundException e) {
        return ResponseEntity.status(404)
            .body(new ErrorResponse("NOT_FOUND", e.getMessage()));
    }
    
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidation(ValidationException e) {
        return ResponseEntity.status(400)
            .body(new ErrorResponse("VALIDATION_ERROR", e.getMessage()));
    }
}

public class ErrorResponse {
    private String code;
    private String message;
    
    // constructors, getters and setters
}
```

## 测试你的集成

### 1. 启动后端服务
确保你的后端服务在 `http://localhost:8080` 运行

### 2. 修改前端配置
更新 `src/api/config.ts` 中的端口号

### 3. 测试API连接
在浏览器开发者工具的Network标签中查看API请求是否正常

### 4. 处理CORS问题
如果遇到跨域问题，在后端添加CORS配置：

```java
@Configuration
public class CorsConfig {
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:5173"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", configuration);
        return source;
    }
}
```

## 常见问题

### Q: 如何添加认证？
A: 在 `src/api/config.ts` 的 `DEFAULT_HEADERS` 中添加 Authorization 头

### Q: 如何处理分页？
A: 修改API接口，添加分页参数，并更新前端的数据加载逻辑

### Q: 如何添加新字段？
A: 同时修改前端的接口定义和后端的实体类，确保字段名称一致

需要更多帮助吗？请告诉我具体遇到的问题！