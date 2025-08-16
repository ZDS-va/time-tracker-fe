<template>
  <div class="category-manager">
    <div class="header">
      <h2>分类管理</h2>
      <button @click="showAddForm = true" class="btn btn-primary">添加分类</button>
    </div>

    <!-- 添加/编辑分类表单 -->
    <div v-if="showAddForm || editingCategory" class="form-overlay">
      <div class="form-container">
        <h3>{{ editingCategory ? '编辑分类' : '添加分类' }}</h3>
        <form @submit.prevent="submitCategory">
          <div class="form-group">
            <label for="categoryName">分类名称:</label>
            <input
              id="categoryName"
              v-model="formData.name"
              type="text"
              required
              class="form-input"
            />
          </div>
          <div class="form-group">
            <label for="categoryDescription">描述:</label>
            <textarea
              id="categoryDescription"
              v-model="formData.description"
              class="form-textarea"
            ></textarea>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              {{ editingCategory ? '更新' : '添加' }}
            </button>
            <button type="button" @click="cancelForm" class="btn btn-secondary">
              取消
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- 分类列表 -->
    <div class="category-list">
      <div v-if="categories.length === 0" class="empty-state">
        <p>暂无分类，请添加第一个分类</p>
      </div>
      <div v-else>
        <div v-for="category in categories" :key="category.id" class="category-item">
          <div class="category-info">
            <h3>{{ category.name }}</h3>
            <p v-if="category.description" class="description">{{ category.description }}</p>
            <span class="project-count">
              {{ getProjectsByCategory(category.id).length }} 个项目
            </span>
          </div>
          <div class="category-actions">
            <button @click="editCategory(category)" class="btn btn-small btn-outline">
              编辑
            </button>
            <button @click="deleteCategory(category.id)" class="btn btn-small btn-danger">
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useTimeTrackerStore, type Category } from '../stores/timeTracker'

const store = useTimeTrackerStore()
const { categories, getProjectsByCategory } = store

const showAddForm = ref(false)
const editingCategory = ref<Category | null>(null)

const formData = reactive({
  name: '',
  description: ''
})

function resetForm() {
  formData.name = ''
  formData.description = ''
}

function editCategory(category: Category) {
  editingCategory.value = category
  formData.name = category.name
  formData.description = category.description || ''
  showAddForm.value = false
}

async function submitCategory() {
  try {
    if (editingCategory.value) {
      store.updateCategory(editingCategory.value.id, {
        name: formData.name,
        description: formData.description
      })
    } else {
      await store.addCategory(formData.name, formData.description)
    }
    cancelForm()
  } catch (error) {
    console.error('提交分类失败:', error)
    alert('操作失败，请检查网络连接或稍后重试')
  }
}

function cancelForm() {
  showAddForm.value = false
  editingCategory.value = null
  resetForm()
}

function deleteCategory(id: string) {
  if (confirm('确定要删除这个分类吗？这将同时删除该分类下的所有项目。')) {
    store.deleteCategory(id)
  }
}
</script>

<style scoped>
.category-manager {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header h2 {
  margin: 0;
  color: #333;
}

.form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.form-container {
  background: white;
  padding: 30px;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.form-container h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #555;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.form-textarea {
  height: 80px;
  resize: vertical;
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.category-list {
  display: grid;
  gap: 20px;
}

.category-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #f9f9f9;
}

.category-info h3 {
  margin: 0 0 5px 0;
  color: #333;
}

.category-info .description {
  margin: 5px 0;
  color: #666;
  font-size: 14px;
}

.project-count {
  font-size: 12px;
  color: #888;
}

.category-actions {
  display: flex;
  gap: 10px;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

/* Button Styles */
.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-primary:hover {
  background: #0056b3;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #545b62;
}

.btn-outline {
  background: transparent;
  color: #007bff;
  border: 1px solid #007bff;
}

.btn-outline:hover {
  background: #007bff;
  color: white;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #c82333;
}

.btn-small {
  padding: 5px 10px;
  font-size: 12px;
}
</style>