import { Modal } from './Modal';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title?: string;
    message: string;
    confirmLabel?: string;
}

export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title = '確認',
    message,
    confirmLabel = '削除する',
}: ConfirmDialogProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-sm">
            <div className="flex flex-col items-center text-center py-2">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                    <AlertTriangle size={20} className="text-accent" strokeWidth={1.5} />
                </div>
                <p className="text-sm text-text-sub leading-relaxed mb-8">
                    {message}
                </p>
                <div className="flex items-center gap-3 w-full">
                    <button
                        onClick={onClose}
                        className="btn-ghost flex-1 justify-center"
                    >
                        キャンセル
                    </button>
                    <button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className="btn-accent flex-1 justify-center"
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
