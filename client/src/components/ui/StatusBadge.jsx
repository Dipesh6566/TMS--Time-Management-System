const STATUS_STYLES = {
    Active: {
        pill: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
        dot: "bg-emerald-500 animate-pulse"
    },
    Approved: {
        pill: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
        dot: "bg-emerald-500"
    },
    Completed: {
        pill: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20",
        dot: "bg-indigo-500"
    },
    Accepted: {
        pill: "bg-sky-50 text-sky-700 ring-1 ring-sky-600/20",
        dot: "bg-sky-500"
    },
    Submitted: {
        pill: "bg-sky-50 text-sky-700 ring-1 ring-sky-600/20",
        dot: "bg-sky-500"
    },
    "In Progress": {
        pill: "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20",
        dot: "bg-blue-500 animate-pulse"
    },
    Pending: {
        pill: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20",
        dot: "bg-amber-500"
    },
    "On Hold": {
        pill: "bg-orange-50 text-orange-700 ring-1 ring-orange-600/20",
        dot: "bg-orange-500"
    },
    "Needs Correction": {
        pill: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
        dot: "bg-rose-500"
    },
    Assigned: {
        pill: "bg-slate-100 text-slate-700 ring-1 ring-slate-600/15",
        dot: "bg-slate-400"
    },
    Inactive: {
        pill: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
        dot: "bg-rose-500"
    }
};

function StatusBadge({ status }) {
    const style = STATUS_STYLES[status] || {
        pill: "bg-slate-100 text-slate-700 ring-1 ring-slate-600/15",
        dot: "bg-slate-400"
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${style.pill}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {status}
        </span>
    );
}

export default StatusBadge;
