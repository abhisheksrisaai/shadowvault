import { useState } from "react";
import {
  Lock,
  Key,
  FileText,
  CreditCard,
  User,
  X,
  Copy,
  Check,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import type { VaultItem } from "@/lib/vault-service";

const typeIconMap: Record<string, React.ElementType> = {
  password: Lock,
  apikey: Key,
  creditcard: CreditCard,
  note: FileText,
  personal: User,
};

interface ItemDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: VaultItem;
  color: string;
  onEdit: () => void;
  onDelete: () => void;
}

interface CopyFieldProps {
  label: string;
  value: string;
  isSecret?: boolean;
}

function CopyField({ label, value, isSecret }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);

  if (!value) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "10px 0",
        borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
      }}
    >
      <span
        style={{
          fontFamily: "'GeistMono', monospace",
          fontSize: "11px",
          fontWeight: 300,
          color: "rgba(255, 255, 255, 0.4)",
          textTransform: "uppercase",
          letterSpacing: "1px",
          minWidth: "100px",
          flexShrink: 0,
        }}
      >
        {label}
      </span>
      <span
        style={{
          flex: 1,
          fontFamily: "'GeistMono', monospace",
          fontSize: "13px",
          fontWeight: 300,
          color: "rgba(255, 255, 255, 0.8)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          wordBreak: isSecret ? "break-all" : "break-word",
        }}
      >
        {isSecret && !revealed
          ? "•".repeat(Math.min(value.length, 24))
          : value}
      </span>
      {isSecret && (
        <button
          onClick={() => setRevealed(!revealed)}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "4px",
            color: revealed
              ? "#E8C496"
              : "rgba(255, 255, 255, 0.4)",
            transition: "color 0.2s ease",
            flexShrink: 0,
          }}
          title={revealed ? "Hide" : "Show"}
        >
          {revealed ? (
            <EyeOff style={{ width: "16px", height: "16px" }} />
          ) : (
            <Eye style={{ width: "16px", height: "16px" }} />
          )}
        </button>
      )}
      <button
        onClick={handleCopy}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "4px",
          color: copied ? "#7CB87C" : "rgba(255, 255, 255, 0.4)",
          transition: "color 0.2s ease",
          flexShrink: 0,
        }}
        title="Copy to clipboard"
      >
        {copied ? (
          <Check style={{ width: "16px", height: "16px" }} />
        ) : (
          <Copy style={{ width: "16px", height: "16px" }} />
        )}
      </button>
    </div>
  );
}

export default function ItemDetailDialog({
  open,
  onOpenChange,
  item,
  color,
  onEdit,
  onDelete,
}: ItemDetailDialogProps) {
  const Icon = typeIconMap[item.type] || Lock;

  const renderFields = () => {
    const d = item.data;
    switch (item.type) {
      case "password":
        return (
          <>
            <CopyField label="Username" value={d.username} />
            <CopyField label="Password" value={d.password} isSecret />
            <CopyField label="Website" value={d.website} />
            <CopyField label="Notes" value={d.notes} />
          </>
        );
      case "apikey":
        return (
          <>
            <CopyField label="Key" value={d.key} isSecret />
            <CopyField label="Service" value={d.service} />
            <CopyField label="Notes" value={d.notes} />
          </>
        );
      case "creditcard":
        return (
          <>
            <CopyField label="Cardholder" value={d.cardholder} />
            <CopyField label="Number" value={d.number} isSecret />
            <CopyField label="Expiry" value={d.expiry} />
            <CopyField label="CVV" value={d.cvv} isSecret />
            <CopyField label="Notes" value={d.notes} />
          </>
        );
      case "note":
        return (
          <>
            <CopyField label="Content" value={d.content} />
          </>
        );
      case "personal":
        return (
          <>
            <CopyField label="Full Name" value={d.fullName} />
            <CopyField label="Email" value={d.email} />
            <CopyField label="Phone" value={d.phone} />
            <CopyField label="Address" value={d.address} />
            <CopyField label="Notes" value={d.notes} />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.7)",
            backdropFilter: "blur(4px)",
            zIndex: 100,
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
            border: "1px solid rgba(212, 165, 116, 0.15)",
            width: "100%",
            maxWidth: "480px",
            maxHeight: "85vh",
            overflow: "auto",
            zIndex: 101,
            padding: "32px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "24px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `${color}15`,
                }}
              >
                <Icon style={{ width: "20px", height: "20px", color }} />
              </div>
              <div>
                <Dialog.Title
                  style={{
                    fontFamily: "'EB Garamond', serif",
                    fontWeight: 400,
                    fontSize: "22px",
                    color: "#FFFFFF",
                    margin: 0,
                  }}
                >
                  {item.name}
                </Dialog.Title>
                <span
                  style={{
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "11px",
                    color: "rgba(255, 255, 255, 0.4)",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  {item.type}
                </span>
              </div>
            </div>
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
                <X style={{ width: "20px", height: "20px" }} />
              </button>
            </Dialog.Close>
          </div>

          <div
            style={{
              marginBottom: "24px",
            }}
          >
            {renderFields()}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "8px",
            }}
          >
            <button
              onClick={() => {
                onOpenChange(false);
                onDelete();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                background: "transparent",
                border: "1px solid rgba(196, 120, 120, 0.3)",
                color: "#C47878",
                fontFamily: "'GeistMono', monospace",
                fontSize: "12px",
                fontWeight: 300,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(196, 120, 120, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              <Trash2 style={{ width: "14px", height: "14px" }} />
              Delete
            </button>
            <button
              onClick={() => {
                onOpenChange(false);
                onEdit();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                background: "#D4A574",
                border: "none",
                color: "#0A0A0A",
                fontFamily: "'GeistMono', monospace",
                fontSize: "12px",
                fontWeight: 400,
                cursor: "pointer",
                transition: "background 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#E8C496";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#D4A574";
              }}
            >
              <Edit2 style={{ width: "14px", height: "14px" }} />
              Edit
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
