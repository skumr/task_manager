import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authQueryOptions } from '../api/authQuery'
import { taskApi } from '../api/taskApi'
import TaskList from '../components/TaskList'
import TaskForm from '../components/modals/TaskForm'
const initialFormData = {
    title: '',
    description: '',
    dueDate: null,
    priority: 'MEDIUM',
    status: 'TO_DO',
}

export default function Home() {
    const queryClient = useQueryClient()
    const [formData, setFormData] = useState(initialFormData)

    const { data: tasks, isLoading, isError } = useQuery({
        queryKey: ['tasks'],
        queryFn: taskApi.getTasks,
    })

    // Create mutation
    const createMutation = useMutation({
        mutationFn: taskApi.createTask,

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['tasks']
            })

            setFormData(initialFormData)
        },
    })

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: taskApi.deleteTask,

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['tasks']
            })
        },
    })

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        createMutation.mutate({
            ...formData,
            dueDate: formData.dueDate || null,
        })
    }

    if (isLoading) return <p>Loading tasks...</p>
    if (isError) return <p>Could not load tasks.</p>

    // Handles both arrays and Spring Boot Page responses
    const items = Array.isArray(tasks)
        ? tasks
        : tasks?.content ?? []

    const latestTasks = [...items]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)

    return (
        <div className="space-y-8">
            {/* Latest Tasks */}
            <section className="latest-tasks space-y-4">
                <h2 className="text-xl font-semibold">
                    Latest Tasks
                </h2>

                <TaskList
                    tasks={latestTasks}
                    onDelete={(id) => deleteMutation.mutate(id)}
                />
            </section>

            {/* Create Task */}
            <TaskForm
                formData={formData}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                isPending={createMutation.isPending}
                isError={createMutation.isError}
                mode="create"
            />

        </div>
    )
}