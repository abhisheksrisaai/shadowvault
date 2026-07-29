import { AlertTriangle, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting: boolean;
}

export default function DeleteConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  isDeleting,
}: DeleteConfirmDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.7)",
            backdropFilter: "blur(4px)",
            zIndex: 200,
          }}
        />
        <Dialog.Content
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background: "rgba(30, 30, 30, 0.95)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(196, 120, 120, 0.2)",
            width: "100%",
            maxWidth: "400px",
            zIndex: 201,
            padding: "32px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <Dialog.Title
              style={{
                fontFamily: "'EB Garamond', serif",
                fontWeight: 400,
                fontSize: "20px",
                color: "#FFFFFF",
                margin: 0,
              }}
            >
              Delete Secret
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                  color: "rgba(255, 255, 255, 0.5)",
                  transition: "color 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "#FFFFFF";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "rgba(255, 255, 255, 0.5)";
                }}
              >
                <X style={{ width: "18px", height: "18px" }} />
              </button>
            </Dialog.Close>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "20px",
              padding: "12px",
              background: "rgba(196, 120, 120, 0.08)",
              border: "1px solid rgba(196, 120, 120, 0.15)",
            }}
          >
            <AlertTriangle
              style={{ width: "24px", height: "24px", color: "#C47878", flexShrink: 0 }}
            />
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "14px",
                fontWeight: 200,
                color: "rgba(255, 255, 255, 0.7)",
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              This secret will be permanently deleted. This action cannot be undone.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
            }}
          >
            <Dialog.Close asChild>
              <button
                style={{
                  padding: "10px 20px",
                  background: "transparent",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "rgba(255, 255, 255, 0.7)",
                  fontFamily: "'GeistMono', monospace",
                  fontSize: "13px",
                  fontWeight: 300,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                  e.currentTarget.style.color = "#FFFFFF";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
                  e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
                }}
              >
                Cancel
              </button>
            </Dialog.Close>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              style={{
                padding: "10px 20px",
                background: "#C47878",
                border: "none",
                color: "#FFFFFF",
                fontFamily: "'GeistMono', monospace",
                fontSize: "13px",
                fontWeight: 400,
                cursor: isDeleting ? "wait" : "pointer",
                opacity: isDeleting ? 0.7 : 1,
                transition: "background 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (!isDeleting) e.currentTarget.style.background = "#D48888";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#C47878";
              }}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
