export default function TaskForm({
    formData,
    handleChange,
    handleSubmit,
    isPending,
    isError,
    mode = 'create',
    onCancel,
}) {
    const isEdit = mode === 'edit';

    return (
        <section className="space-y-4">
            <h2 className="text-xl font-semibold">
                {isEdit ? 'Edit Task' : 'Create a New Task'}
            </h2>

            <form
                onSubmit={handleSubmit}
                className="space-y-4 max-w-lg"
            >
                <div>
                    <label htmlFor="title">
                        Title
                    </label>

                    <input
                        id="title"
                        name="title"
                        type="text"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-md p-2"
                    />
                </div>

                <div>
                    <label htmlFor="description">
                        Description
                    </label>

                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-md p-2"
                    />
                </div>

                <div>
                    <label htmlFor="dueDate">
                        Due Date
                    </label>

                    <input
                        id="dueDate"
                        name="dueDate"
                        type="date"
                        value={formData.dueDate ?? ''}
                        onChange={handleChange}
                        className="w-full border rounded-md p-2"
                    />
                </div>

                <div>
                    <label htmlFor="priority">
                        Priority
                    </label>

                    <select
                        id="priority"
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        className="w-full border rounded-md p-2"
                    >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="status">
                        Status
                    </label>

                    <select
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="w-full border rounded-md p-2"
                    >
                        <option value="TO_DO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="DONE">Done</option>
                    </select>
                </div>

                {isError && (
                    <p className="text-red-600 text-sm">
                        {isEdit
                            ? 'Failed to update task. Please try again.'
                            : 'Failed to create task. Please try again.'}
                    </p>
                )}

                <div className="flex gap-2">
                    <button
                        type="submit"
                        disabled={isPending}
                        className="bg-gray-500 text-black px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                        {isPending
                            ? (isEdit ? 'Updating...' : 'Creating...')
                            : (isEdit ? 'Update Task' : 'Create Task')}
                    </button>

                    {isEdit && onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isPending}
                            className="border px-4 py-2 rounded-md"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </section>
    );
}