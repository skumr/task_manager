import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
} from "./ui/card"

export default function Task({ task, onDelete }) {
    return (
        <Card size="sm" className="w-full">
            <CardHeader>
                <CardTitle className="text-base">
                    {task.title}
                </CardTitle>
                <CardDescription>
                    {task.status} · {task.priority}
                    {task.dueDate ? ` · Due ${task.dueDate}` : ''}
                </CardDescription>
            </CardHeader>

            <CardContent className="flex items-start justify-between gap-3">
                <p className="text-sm text-muted-foreground line-clamp-2">
                    {task.description}
                </p>
                <button
                    type="button"
                    onClick={() => onDelete?.(task.id)}
                    className="button-danger shrink-0"
                >
                    Delete
                </button>
            </CardContent>
        </Card>
    )
}