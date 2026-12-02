import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { taskApi } from '../api/taskApi'
import EditTask from '../components/modals/EditTask';

export default function Tasks() {
  const queryClient = useQueryClient();
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['tasks'],
    queryFn: taskApi.getTasks,
  });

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

  if (isPending) return <p>Loading...</p>;
  if (isError) return <p>Error: {error.response?.data?.detail || error.message}</p>;

  // Handles both plain arrays ([...]) and Spring Boot Page responses ({ content: [...] })
  const items = Array.isArray(data) ? data : data?.content ?? [];

  return (
    <div>
      <h1>Tasks Page</h1>
      <table>
        <thead>
          <tr>
            <th>ID</th>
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
              <td colSpan="7">No tasks found.</td>
            </tr>
          ) : (
            items.map((task) => (
              <tr key={task.id}>
                <td>{task.id}</td>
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
      {selectedTaskId != null && (
        <EditTask taskId={selectedTaskId} onClose={handleCloseEdit} />
      )}
    </div>
  );
}
