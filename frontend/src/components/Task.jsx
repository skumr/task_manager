import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
} from "./ui/card"

export default function Task({ task, onDelete }) {
    return (
        <Card className="w-full">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1">
                    <CardTitle className="text-base">
                        {task.title}
                    </CardTitle>

                    <CardDescription>
                        Created {new Date(task.createdAt).toLocaleDateString()}
                    </CardDescription>
                </div>
            </CardHeader>

            <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                    {task.description}
                </p>

                <div className="flex flex-row items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Status: {task.status}
                    </p>

                    <p className="text-sm text-muted-foreground">
                        Priority: {task.priority}
                    </p>
                </div>

                <div className="flex flex-row items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Due: {task.dueDate}
                    </p>

                    <button
                        type="button"
                        onClick={() => onDelete?.(task.id)}
                        className="rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
                    >
                        Delete
                    </button>
                </div>
            </CardContent>
        </Card>
    )
}