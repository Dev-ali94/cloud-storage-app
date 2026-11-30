import { FolderOpenIcon } from "lucide-react";

export function EmptyState({
    title = "No items found",
    description = "Drag & drop files here or click New to get started.",
    icon: Icon = FolderOpenIcon,
    action,
}) {
    return (
        <div className="flex flex-col border-2 border-dashed rounded-2xl border-zinc-800 items-center justify-center py-16 px-4 text-center">
            <div className="size-16 rounded-2xl bg-purple-600/10 border border-purple-600/30 text-purple-600 flex items-center justify-center mb-4 ">
                <Icon className="size-8" />
            </div>
            <h3 className="text-base font-medium text-zinc-100 mb-1">{title}</h3>
            <p className="text-sm text-zinc-300 max-w-sm mb-6">{description}</p>
            {action && <div>{action}</div>}
        </div>
    );
}
