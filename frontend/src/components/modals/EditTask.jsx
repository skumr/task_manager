import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { taskApi } from '../../api/taskApi'
import TaskForm from '../modals/TaskForm'

const initialFormData = {
    title: '',
    description: '',
    dueDate: null,
    priority: 'MEDIUM',
    status: 'TO_DO',
}

export default function EditTask({ taskId, onClose }) {
    const queryClient = useQueryClient()

    const {data: task, isLoading, isError: isFetchError,} = useQuery({
        queryKey: ['task', taskId],
        queryFn: () => taskApi.getTaskById(taskId),
        enabled: taskId != null,
    })

    const [formData, setFormData] = useState(initialFormData)

    useEffect(() => {
        if (task) {
            setFormData({
                title: task.title ?? '',
                description: task.description ?? '',
                dueDate: task.dueDate ?? null,
                priority: task.priority ?? 'MEDIUM',
                status: task.status ?? 'TO_DO',
            })
        }
    }, [task])

    // Update mutation
    const updateMutation = useMutation({
        mutationFn: (updatedTask) =>
            taskApi.updateTask(taskId, updatedTask),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['tasks']
            })

            queryClient.invalidateQueries({
                queryKey: ['task', taskId]
            })

            onClose()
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

        updateMutation.mutate({
            ...formData,
            dueDate: formData.dueDate || null,
        })
    }

    if (isLoading) {
        return <p>Loading task...</p>
    }

    if (isFetchError || !task) {
        return (
            <div>
                <p>Could not load task.</p>
                <button onClick={onClose}>
                    Close
                </button>
            </div>
        )
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-lg">
                <TaskForm
                    formData={formData}
                    handleChange={handleChange}
                    handleSubmit={handleSubmit}
                    isPending={updateMutation.isPending}
                    isError={updateMutation.isError}
                    mode="edit"
                    onCancel={onClose}
                />
            </div>
        </div>
    )
}