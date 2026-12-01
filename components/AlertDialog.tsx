'use client';

import { BolmsoAlertDialog } from '@bolmso/auth/ui';

interface AlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'error' | 'warning' | 'info' | 'success';
  confirmText?: string;
}

export default function AlertDialog({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  confirmText = 'OK',
}: AlertDialogProps) {
  const tone = type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'default';

  return (
    <BolmsoAlertDialog
      open={isOpen}
      tone={tone}
      title={title}
      description={message}
      confirmLabel={confirmText}
      cancelLabel={null}
      onConfirm={onClose}
      onCancel={onClose}
    />
  );
}
