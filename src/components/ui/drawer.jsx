import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { cn } from "@/lib/utils";

export function Drawer({ open, onOpenChange, children }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </Dialog.Root>
  );
}

export function DrawerContent({ className, children }) {
  return (
    <Dialog.Portal forceMount>
      <AnimatePresence>
        <Dialog.Overlay asChild>
          <motion.div
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        </Dialog.Overlay>
        <Dialog.Content asChild>
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={cn(
              "fixed right-0 top-0 z-50 flex h-full w-full max-w-[92vw] flex-col border-l border-slate-200 bg-slate-50 shadow-2xl md:max-w-2xl xl:max-w-3xl",
              className
            )}
          >
            {children}
          </motion.div>
        </Dialog.Content>
      </AnimatePresence>
    </Dialog.Portal>
  );
}

export function DrawerHeader({ className, children }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5", className)}>
      {children}
      <Dialog.Close className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800">
        <X className="h-5 w-5" />
      </Dialog.Close>
    </div>
  );
}

export function DrawerBody({ className, children }) {
  return <div className={cn("flex-1 overflow-y-auto bg-slate-50 p-4 md:p-6", className)}>{children}</div>;
}

export function DrawerTitle(props) {
  return <Dialog.Title className="text-lg font-semibold text-slate-900" {...props} />;
}

export function DrawerDescription(props) {
  return <Dialog.Description className="mt-1 text-sm text-slate-500" {...props} />;
}
