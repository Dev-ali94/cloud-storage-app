import { FileTextIcon, ImageIcon, FilmIcon, MusicIcon, FileArchiveIcon, FileSpreadsheetIcon, FileCodeIcon, FileIcon } from "lucide-react";
import { toast } from "react-hot-toast";

// Sorting options for files
export const SORT_OPTIONS = [
    { label: "Name (A-Z)", value: "name_asc" },
    { label: "Name (Z-A)", value: "name_desc" },
    { label: "Date (Newest first)", value: "date_desc" },
    { label: "Date (Oldest first)", value: "date_asc" },
    { label: "Size (Largest first)", value: "size_desc" },
    { label: "Size (Smallest first)", value: "size_asc" },
];

// Format bytes into human readable string (e.g. 1.25 MB)
export function formatBytes(bytes, decimals = 2) {
    const num = Number(bytes);
    if (!num || num === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(num) / Math.log(k));
    return parseFloat((num / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

const ICON_RULES = [
    {
        test: (m) => m.startsWith("image/"),
        Icon: ImageIcon,
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/30",
    },
    {
        test: (m) => m.startsWith("video/"),
        Icon: FilmIcon,
        color: "text-purple-500",
        bg: "bg-purple-500/10",
        border: "border-purple-500/30",
    },
    {
        test: (m) => m.startsWith("audio/"),
        Icon: MusicIcon,
        color: "text-pink-500",
        bg: "bg-pink-500/10",
        border: "border-pink-500/30",
    },
    {
        test: (m) => m === "application/pdf",
        Icon: FileTextIcon,
        color: "text-red-500",
        bg: "bg-red-500/10",
        border: "border-red-500/30",
    },
    {
        test: (m) => /(zip|tar|rar|compressed)/i.test(m),
        Icon: FileArchiveIcon,
        color: "text-amber-500",
        bg: "bg-amber-500/10",
        border: "border-amber-500/30",
    },
    {
        test: (m) => /(excel|spreadsheet|csv)/i.test(m),
        Icon: FileSpreadsheetIcon,
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/30",
    },
    {
        test: (m) => /(json|javascript|html|css|xml)/i.test(m),
        Icon: FileCodeIcon,
        color: "text-cyan-500",
        bg: "bg-cyan-500/10",
        border: "border-cyan-500/30",
    },
];


export function getFileIcon(mime_type, className = "size-6") {
    const match = ICON_RULES.find((rule) =>
        rule.test(mime_type || "")
    );

    const Icon = match ? match.Icon : FileIcon;
    const color = match ? match.color : "text-orange-500";
    const bg = match ? match.bg : "bg-orange-500/10";
    const border = match ? match.border : "border-orange-500/30";

    return (
        <div className={`flex items-center justify-center rounded-xl border p-2 shrink-0 ${bg} ${border}`}>
            <Icon className={`${className} ${color}`} />
        </div>
    );
}

const BORDER_COLOR = [
    {
        test: (m) => m.startsWith("image/"),
        border: "hover:border-emerald-600",
    },
    {
        test: (m) => m.startsWith("video/"),
        border: "hover:border-purple-600",
    },
    {
        test: (m) => m.startsWith("audio/"),
        border: "hover:border-pink-600",
    },
    {
        test: (m) => m === "application/pdf",
        border: "hover:border-red-600",
    },
    {
        test: (m) => /(zip|tar|rar|compressed)/i.test(m),
        border: "hover:border-amber-600",
    },
    {
        test: (m) => /(excel|spreadsheet|csv)/i.test(m),
        border: "hover:border-emerald-600",
    },
    {
        test: (m) => /(json|javascript|html|css|xml)/i.test(m),
        border: "hover:border-cyan-600",
    },
];

export function getBorderColor(mime_type) {
    const match = BORDER_COLOR.find((rule) =>
        rule.test(mime_type || "")
    );

    return match?.border ?? "hover:border-orange-500/30";
}


// Helper to copy share link to clipboard
export const copyShareLink = (token) => {
    const url = `${window.location.origin}/s/${token}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard!");
    return url;
};
