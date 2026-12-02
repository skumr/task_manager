import Task from './Task'

export default function TaskList({ tasks, onDelete }) {
    if (!tasks?.length) {
        return (
            <p className="text-muted-foreground text-sm">
                No tasks available.
            </p>
        )
    }

    return (
        <div className="grid grid-cols-2 gap-3">
            {tasks.map(task => (
                <Task
                    key={task.id}
                    task={task}
                    onDelete={onDelete}
                />
            ))}
        </div>
    )
}