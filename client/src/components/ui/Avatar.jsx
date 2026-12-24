const AVATAR_TONES = [
    "from-indigo-500 to-blue-600",
    "from-emerald-500 to-teal-600",
    "from-violet-500 to-purple-600",
    "from-amber-500 to-orange-600",
    "from-sky-500 to-cyan-600",
    "from-rose-500 to-pink-600"
];

function getInitials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getToneIndex(name = "") {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % AVATAR_TONES.length;
}

function Avatar({ name, size = "md" }) {
    const sizes = {
        sm: "h-7 w-7 text-[11px]",
        md: "h-9 w-9 text-xs",
        lg: "h-10 w-10 text-sm"
    };

    const gradient = AVATAR_TONES[getToneIndex(name)];

    return (
        <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold text-white shadow-sm ${gradient} ${sizes[size] || sizes.md}`}
        >
            {getInitials(name)}
        </span>
    );
}

export default Avatar;
