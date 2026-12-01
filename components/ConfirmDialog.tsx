'use client';

import { BolmsoConfirmDialog } from '@bolmso/auth/ui';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onCancel?: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info' | 'success';
  children?: React.ReactNode;
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  onCancel,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning',
  children,
}: ConfirmDialogProps) {
  const tone = type === 'danger' ? 'danger' : type === 'warning' ? 'warning' : 'default';

  return (
    <BolmsoConfirmDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      onCancel={onCancel}
      title={title}
      message={message}
      confirmLabel={confirmText}
      cancelLabel={cancelText}
      tone={tone}
    >
      {children}
    </BolmsoConfirmDialog>
  );
}
