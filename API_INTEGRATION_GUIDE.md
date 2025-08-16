# 后端API集成指南

## 概述

这个指南将帮助你理解如何将前端时间追踪应用与你的后端Controller接口对接。

## 当前API调用位置

### 1. 时间追踪相关API

在 `src/stores/timeTracker.ts` 文件中，有两个关键函数需要对接后端：

#### 开始计时 API
```typescript
// 位置：src/stores/timeTracker.ts 第103行左右
function startTimer(projectId: string) {
  // 如果有活跃的计时器，先停止它
  if (activeRecord.value) {
    stopTimer()
  }

  const record: TimeRecord = {
    id: Date.now().toString(),
    projectId,
    startTime: new Date(),
    isActive: true
  }
  
  timeRecords.value.push(record)
  activeRecord.value = record
  
  // 🔥 这里需要调用你的后端API
  console.log('Timer started for project:', projectId, 'at:', record.startTime)
  
  return record
}
```

**替换为后端API调用：**
```typescript
function startTimer(projectId: string) {
  if (activeRecord.value) {
    stopTimer()
  }

  const record: TimeRecord = {
    id: Date.now().toString(),
    projectId,
    startTime: new Date(),
    isActive: true
  }
  
  timeRecords.value.push(record)
  activeRecord.value = record
  
  // 调用后端API
  fetch('/api/time-records/start', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      projectId: projectId,
      startTime: record.startTime.toISOString()
    })
  })
  .then(response => response.json())
  .then(data => {
    console.log('Timer started successfully:', data)
    // 可以用后端返回的ID更新本地记录
    if (data.id) {
      record.id = data.id
    }
  })
  .catch(error => {
    console.error('Failed to start timer:', error)
    // 处理错误，可能需要回滚本地状态
  })
  
  return record
}
```

#### 停止计时 API
```typescript
// 位置：src/stores/timeTracker.ts 第118行左右
function stopTimer() {
  if (activeRecord.value) {
    const endTime = new Date()
    activeRecord.value.endTime = endTime
    activeRecord.value.isActive = false
    
    // 🔥 这里需要调用你的后端API
    console.log('Timer stopped for project:', activeRecord.value.projectId, 'at:', endTime)
    
    activeRecord.value = null
  }
}
```

**替换为后端API调用：**
```typescript
function stopTimer() {
  if (activeRecord.value) {
    const endTime = new Date()
    const recordToStop = activeRecord.value
    
    recordToStop.endTime = endTime
    recordToStop.isActive = false
    
    // 调用后端API
    fetch(`/api/time-records/${recordToStop.id}/stop`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        endTime: endTime.toISOString()
      })
    })
    .then(response => response.json())
    .then(data => {
      console.log('Timer stopped successfully:', data)
    })
    .catch(error => {
      console.error('Failed to stop timer:', error)
      // 处理错误
    })
    
    activeRecord.value = null
  }
}
```

### 2. 分类管理API

在 `src/stores/timeTracker.ts` 中的分类相关函数：

```typescript
// 添加分类
function addCategory(name: string, description?: string) {
  const category: Category = {
    id: Date.now().toString(),
    name,
    description,
    createdAt: new Date()
  }
  
  // 🔥 调用后端API
  fetch('/api/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description })
  })
  .then(response => response.json())
  .then(data => {
    category.id = data.id // 使用后端返回的ID
    categories.value.push(category)
  })
  
  return category
}

// 更新分类
function updateCategory(id: string, updates: Partial<Omit<Category, 'id' | 'createdAt'>>) {
  fetch(`/api/categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  })
  .then(() => {
    const index = categories.value.findIndex(c => c.id === id)
    if (index !== -1) {
      categories.value[index] = { ...categories.value[index], ...updates }
    }
  })
}

// 删除分类
function deleteCategory(id: string) {
  fetch(`/api/categories/${id}`, {
    method: 'DELETE'
  })
  .then(() => {
    // 删除本地数据
    const projectsToDelete = projects.value.filter(p => p.categoryId === id)
    projectsToDelete.forEach(project => {
      deleteProject(project.id)
    })
    categories.value = categories.value.filter(c => c.id !== id)
  })
}
```

### 3. 项目管理API

类似地，项目相关的API调用：

```typescript
// 添加项目
function addProject(name: string, categoryId: string, description?: string) {
  fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, categoryId, description })
  })
  .then(response => response.json())
  .then(data => {
    const project: Project = {
      id: data.id,
      name,
      description,
      categoryId,
      createdAt: new Date(data.createdAt)
    }
    projects.value.push(project)
  })
}
```

## 参数调整位置

### 1. 数据模型调整

如果需要调整数据结构，在 `src/stores/timeTracker.ts` 的接口定义部分：

```typescript
// 第4-25行，可以根据后端字段调整
export interface Category {
  id: string
  name: string
  description?: string
  createdAt: Date
  // 添加新字段，例如：
  // color?: string
  // userId?: string
}

export interface Project {
  id: string
  name: string
  description?: string
  categoryId: string
  createdAt: Date
  // 添加新字段，例如：
  // estimatedHours?: number
  // priority?: 'low' | 'medium' | 'high'
}

export interface TimeRecord {
  id: string
  projectId: string
  startTime: Date
  endTime?: Date
  isActive: boolean
  // 添加新字段，例如：
  // notes?: string
  // tags?: string[]
}
```

### 2. 表单字段调整

#### 分类表单
在 `src/components/CategoryManager.vue` 中调整表单字段：

```vue
<!-- 在第20-30行左右，添加新的表单字段 -->
<div class="form-group">
  <label for="categoryColor">颜色:</label>
  <input
    id="categoryColor"
    v-model="formData.color"
    type="color"
    class="form-input"
  />
</div>
```

#### 项目表单
在 `src/components/ProjectManager.vue` 中调整：

```vue
<!-- 添加新字段 -->
<div class="form-group">
  <label for="estimatedHours">预估工时:</label>
  <input
    id="estimatedHours"
    v-model.number="formData.estimatedHours"
    type="number"
    class="form-input"
  />
</div>
```

### 3. API端点配置

建议创建一个API配置文件 `src/api/config.ts`：

```typescript
// src/api/config.ts
export const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-production-api.com'
  : 'http://localhost:8080' // 你的后端端口

export const API_ENDPOINTS = {
  categories: {
    list: '/api/categories',
    create: '/api/categories',
    update: (id: string) => `/api/categories/${id}`,
    delete: (id: string) => `/api/categories/${id}`,
  },
  projects: {
    list: '/api/projects',
    create: '/api/projects',
    update: (id: string) => `/api/projects/${id}`,
    delete: (id: string) => `/api/projects/${id}`,
  },
  timeRecords: {
    start: '/api/time-records/start',
    stop: (id: string) => `/api/time-records/${id}/stop',
    list: '/api/time-records',
  }
}
```

然后创建API服务文件 `src/api/timeTracker.ts`：

```typescript
// src/api/timeTracker.ts
import { API_BASE_URL, API_ENDPOINTS } from './config'

class TimeTrackerAPI {
  private async request(url: string, options: RequestInit = {}) {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`)
    }
    
    return response.json()
  }

  // 分类相关
  async createCategory(data: { name: string; description?: string }) {
    return this.request(API_ENDPOINTS.categories.create, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateCategory(id: string, data: Partial<{ name: string; description?: string }>) {
    return this.request(API_ENDPOINTS.categories.update(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteCategory(id: string) {
    return this.request(API_ENDPOINTS.categories.delete(id), {
      method: 'DELETE',
    })
  }

  // 项目相关
  async createProject(data: { name: string; categoryId: string; description?: string }) {
    return this.request(API_ENDPOINTS.projects.create, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // 时间记录相关
  async startTimer(data: { projectId: string; startTime: string }) {
    return this.request(API_ENDPOINTS.timeRecords.start, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async stopTimer(id: string, data: { endTime: string }) {
    return this.request(API_ENDPOINTS.timeRecords.stop(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }
}

export const timeTrackerAPI = new TimeTrackerAPI()
```

## 后端Controller示例

为了帮助你理解前端期望的数据格式，这里是一些Controller示例：

### Spring Boot Controller示例

```java
@RestController
@RequestMapping("/api")
public class TimeTrackerController {

    @PostMapping("/categories")
    public ResponseEntity<Category> createCategory(@RequestBody CreateCategoryRequest request) {
        Category category = categoryService.create(request.getName(), request.getDescription());
        return ResponseEntity.ok(category);
    }

    @PostMapping("/time-records/start")
    public ResponseEntity<TimeRecord> startTimer(@RequestBody StartTimerRequest request) {
        TimeRecord record = timeRecordService.startTimer(
            request.getProjectId(), 
            request.getStartTime()
        );
        return ResponseEntity.ok(record);
    }

    @PutMapping("/time-records/{id}/stop")
    public ResponseEntity<TimeRecord> stopTimer(
        @PathVariable String id, 
        @RequestBody StopTimerRequest request
    ) {
        TimeRecord record = timeRecordService.stopTimer(id, request.getEndTime());
        return ResponseEntity.ok(record);
    }
}
```

## 总结

1. **主要修改位置**：`src/stores/timeTracker.ts` 中的函数
2. **参数调整**：接口定义和表单组件
3. **API配置**：建议创建专门的API服务文件
4. **错误处理**：记得添加适当的错误处理和用户反馈

需要我帮你实现具体的某个部分吗？