import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    maxWidth?: string;
}

export function Modal({ isOpen, onClose, title, children, footer, maxWidth = 'max-w-lg' }: ModalProps) {
    const overlayRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEsc);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return createPortal(
        <div
            ref={overlayRef}
            style={{ position: 'fixed', inset: 0, zIndex: 9999 }}
            className="flex items-center justify-center p-4"
            onClick={(e) => {
                if (e.target === overlayRef.current) onClose();
            }}
        >
            {/* Overlay — 透明（操作ブロックのみ） */}
            <div style={{ position: 'absolute', inset: 0 }} />

            {/* Panel */}
            <div className={`relative ${maxWidth} w-full bg-surface border border-edge shadow-xl animate-fade-in-scale flex flex-col max-h-[85vh]`}>
                {/* Header */}
                <div className="flex items-center justify-between px-8 pt-8 pb-4 shrink-0">
                    <div>
                        <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-1">
                            {title}
                        </span>
                        <h2 className="font-display text-xl text-text">{title}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-text-muted hover:text-text transition-colors duration-300"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Divider */}
                <div className="mx-8 border-t border-edge shrink-0" />

                {/* Body — スクロール可能 */}
                <div className="px-8 py-6 overflow-y-auto flex-1 min-h-0">
                    {children}
                </div>

                {/* Footer — 固定位置 */}
                {footer && (
                    <>
                        <div className="mx-8 border-t border-edge shrink-0" />
                        <div className="px-8 py-4 shrink-0">
                            {footer}
                        </div>
                    </>
                )}
            </div>
        </div>,
        document.body
    );
}
