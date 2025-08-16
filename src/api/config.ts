// API配置文件
export const API_BASE_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://your-production-api.com'
    : 'http://localhost:5001' // 修改为后端端口

export const API_ENDPOINTS = {
  categories: {
    list: '/api/categories',
    create: '/api/categories',
    // update: (id: string) => `/api/categories/${id}`,
    // delete: (id: string) => `/api/categories/${id}`,
  },
  projects: {
    list: '/api/projects',
    create: '/api/projects',
    // update: (id: string) => `/api/projects/${id}`,
    // delete: (id: string) => `/api/projects/${id}`,
  },
  timeRecords: {
    start: '/api/timelogs/start',
    stop: (id: string) => `/api/time-records/${id}/stop`,
    list: '/api/time-records',
  },
}

// 请求配置
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  // 如果需要认证，可以在这里添加
  // 'Authorization': 'Bearer ' + getToken(),
}
