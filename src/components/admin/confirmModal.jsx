import { AlertTriangle, X } from "lucide-react";

function ConfirmModal({
    isOpen,
    title = "Are you sure?",
    message = "This action cannot be undone.",
    confirmText = "Delete",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    loading = false,
}) {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-[#766C51]">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-full p-2 text-gray-400 transition hover:bg-[#EDEFE3] hover:text-[#766C51]"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Icon and Message */}
                <div className="mb-7 flex flex-col items-center text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FCE9E7]">
                        <AlertTriangle
                            size={30}
                            className="text-[#C45D52]"
                        />
                    </div>

                    <p className="text-sm leading-6 text-gray-500">
                        {message}
                    </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="flex-1 rounded-xl border border-[#EDEFE3] px-4 py-3 text-sm font-medium text-[#766C51] transition hover:bg-[#EDEFE3] disabled:opacity-50"
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex-1 rounded-xl bg-[#B85C50] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#A64F44] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Deleting..." : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;