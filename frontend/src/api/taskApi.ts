import { api } from './client'

export const taskApi = {
    getTasks: () => api.get('/tasks/all').then((res) => res.data),
    getTaskById: (taskId) => api.get(`/tasks/id/${taskId}`).then((res) => res.data),
    createTask: (task) => api.post('/tasks', task).then((res) => res.data),
    updateTask: (taskId, task) => api.put(`/tasks/update/${taskId}`, task).then((res) => res.data),
    deleteTask: (taskId) => api.delete(`/tasks/delete/${taskId}`).then((res) => res.data),
    searchTasks: ({title, description, status}) => api.get('/tasks/search', {
        params: {
            title: title || undefined,
            description: description || undefined,
            status: status || undefined,
        },        
    }).then((res) => res.data),
}