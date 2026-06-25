import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';

interface NotesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (notes: string) => void;
  initialNotes?: string;
}

export const NotesDialog: React.FC<NotesDialogProps> = ({ open, onOpenChange, onConfirm, initialNotes = '' }) => {
  const [value, setValue] = useState(initialNotes);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card border rounded-lg shadow-lg p-6 w-96 z-50">
          <Dialog.Title className="text-lg font-semibold text-foreground mb-4">编辑备注</Dialog.Title>
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="输入备注内容"
            rows={4}
            className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm mb-4 resize-none"
            autoFocus
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => onOpenChange(false)} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm">取消</button>
            <button onClick={() => { onConfirm(value); onOpenChange(false); }} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">确认</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
