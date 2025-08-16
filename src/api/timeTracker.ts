import { API_BASE_URL, API_ENDPOINTS, DEFAULT_HEADERS } from './config'
import type { Category, Project, TimeRecord } from '../stores/timeTracker'

// API请求和响应的类型定义
export interface CreateCategoryRequest {
  name: string
  description?: string
}

export interface CreateProjectRequest {
  name: string
  categoryId: string
  description?: string
}

export interface StartTimerRequest {
  projectId: string
  startTime: string
}

export interface StopTimerRequest {
  endTime: string
}

class TimeTrackerAPI {
  private async request<T>(url: string, options: RequestInit = {}): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
          ...DEFAULT_HEADERS,
          ...options.headers,
        },
        ...options,
      })
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('API Request failed:', error)
      throw error
    }
  }

  // ==================== 分类相关API ====================
  
  async getCategories(): Promise<Category[]> {
    return this.request<Category[]>(API_ENDPOINTS.categories.list)
  }

  async createCategory(data: CreateCategoryRequest): Promise<Category> {
    return this.request<Category>(API_ENDPOINTS.categories.create, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateCategory(id: string, data: Partial<CreateCategoryRequest>): Promise<Category> {
    return this.request<Category>(API_ENDPOINTS.categories.update(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteCategory(id: string): Promise<void> {
    return this.request<void>(API_ENDPOINTS.categories.delete(id), {
      method: 'DELETE',
    })
  }

  // ==================== 项目相关API ====================
  
  async getProjects(): Promise<Project[]> {
    return this.request<Project[]>(API_ENDPOINTS.projects.list)
  }

  async createProject(data: CreateProjectRequest): Promise<Project> {
    return this.request<Project>(API_ENDPOINTS.projects.create, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateProject(id: string, data: Partial<CreateProjectRequest>): Promise<Project> {
    return this.request<Project>(API_ENDPOINTS.projects.update(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteProject(id: string): Promise<void> {
    return this.request<void>(API_ENDPOINTS.projects.delete(id), {
      method: 'DELETE',
    })
  }

  // ==================== 时间记录相关API ====================
  
  async getTimeRecords(): Promise<TimeRecord[]> {
    return this.request<TimeRecord[]>(API_ENDPOINTS.timeRecords.list)
  }

  async startTimer(data: StartTimerRequest): Promise<TimeRecord> {
    return this.request<TimeRecord>(API_ENDPOINTS.timeRecords.start, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async stopTimer(id: string, data: StopTimerRequest): Promise<TimeRecord> {
    return this.request<TimeRecord>(API_ENDPOINTS.timeRecords.stop(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }
}

// 导出单例实例
export const timeTrackerAPI = new TimeTrackerAPI()

// 导出类型，方便其他地方使用
export type { TimeTrackerAPI }