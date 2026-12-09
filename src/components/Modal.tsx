"use client";

import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
};

/** Accessible modal, built on the shadcn/ui Dialog (Radix) pattern:
 *  closes on Esc, backdrop click and the × button; traps focus; becomes a
 *  full-screen sheet on mobile (<640px). Styled in the Kwadat design
 *  system: warm surface, 16px radius, 20px display title, 13px body. */
export default function Modal({ open, onClose, title, children, wide }: ModalProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border-border bg-surface p-4 shadow-xl sm:max-w-lg ${
          wide ? "sm:max-w-3xl" : ""
        } max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:mt-auto max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:rounded-t-[20px] max-sm:p-4`}
      >
        <DialogHeader className="text-left">
          <DialogTitle className="pr-8 font-display text-xl font-bold leading-tight">{title}</DialogTitle>
          <DialogDescription className="sr-only">
            {title} — press Escape or the close button to dismiss.
          </DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
