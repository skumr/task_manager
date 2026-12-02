import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { taskApi } from '../api/taskApi'
import EditTask from '../components/modals/EditTask';
import TaskSearch from '../components/TaskSearch'

export default function Tasks() {
  const queryClient = useQueryClient();

  const emptyFilters = { title: '', description: '', status: '' }
  const [filters, setFilters] = useState(emptyFilters)
  const [page, setPage] = useState(0)
  const hasFilters = Boolean(filters.title || filters.description || filters.status)

  const handleSearch = (nextFilters) => {
    setFilters(nextFilters)
    setPage(0)
  }

  const { data, isPending, isError, error } = useQuery({
    queryKey: hasFilters ? ['tasks', filters, page] : ['tasks', page],
    queryFn: () => (hasFilters ? taskApi.searchTasks({ ...filters, page }) : taskApi.getTasks(page)),
  })

  const [selectedTaskId, setSelectedTaskId] = useState(null)

  const handleEdit = (taskId) => {
    setSelectedTaskId(taskId)
  }

  const handleCloseEdit = () => {
    setSelectedTaskId(null)
  }

  const deleteMutation = useMutation({
    mutationFn: taskApi.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const items = Array.isArray(data) ? data : data?.content ?? [];

  return (
    <div>
      <h1 className="page-title">Tasks</h1>
      <TaskSearch onSearch={handleSearch} />
      {isPending ? (
        <p>Loading...</p>
      ) : isError ? (
        <p>Error: {error.response?.data?.detail || error.message}</p>
      ) : (
      <table className="task-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan="6">No tasks found.</td>
            </tr>
          ) : (
            items.map((task) => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td>{task.description}</td>
                <td>{task.dueDate}</td>
                <td>{task.status}</td>
                <td>{task.priority}</td>
                <td>
                  <button
                    onClick={() => handleEdit(task.id)}
                  >Edit
                  </button>
                  <button
                    className="button-danger"
                    onClick={() => deleteMutation.mutate(task.id)}
                    disabled={deleteMutation.isPending}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      )}
      {!isPending && !isError && (
        <div className="pager">
          <button
            type="button"
            className="button-secondary"
            onClick={() => setPage((current) => current - 1)}
            disabled={page <= 0}
          >
            Previous
          </button>
          <span>
            Page {page + 1} of {Math.max(data?.page?.totalPages ?? 1, 1)}
          </span>
          <button
            type="button"
            onClick={() => setPage((current) => current + 1)}
            disabled={page + 1 >= (data?.page?.totalPages ?? 1)}
          >
            Next
          </button>
        </div>
      )}
      {selectedTaskId != null && (
        <EditTask taskId={selectedTaskId} onClose={handleCloseEdit} />
      )}
    </div>
  );
}
