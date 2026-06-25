import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmText = '确认',
  cancelText = '取消',
}) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card border rounded-lg shadow-lg p-6 w-80 z-50">
          <Dialog.Title className="text-lg font-semibold text-foreground mb-2">{title}</Dialog.Title>
          <Dialog.Description className="text-sm text-muted-foreground mb-6">{description}</Dialog.Description>
          <div className="flex justify-end gap-3">
            <button onClick={() => onOpenChange(false)} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm">{cancelText}</button>
            <button onClick={() => { onConfirm(); onOpenChange(false); }} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">{confirmText}</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
