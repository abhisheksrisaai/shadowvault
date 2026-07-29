import { useState } from "react";
import {
  Lock,
  Key,
  FileText,
  CreditCard,
  User,
  Copy,
  Check,
  Star,
  Edit2,
  Trash2,
} from "lucide-react";
import { updateVaultItem, type VaultItem } from "@/lib/vault-service";

const typeIconMap: Record<string, React.ElementType> = {
  password: Lock,
  apikey: Key,
  creditcard: CreditCard,
  note: FileText,
  personal: User,
};

interface VaultItemCardProps {
  item: VaultItem;
  color: string;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onRefresh: () => void;
}

export default function VaultItemCard({
  item,
  color,
  onClick,
  onEdit,
  onDelete,
  onRefresh,
}: VaultItemCardProps) {
  const [copied, setCopied] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);
  const Icon = typeIconMap[item.type] || Lock;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy =
      item.data.password ||
      item.data.key ||
      item.data.number ||
      item.data.content ||
      item.name;
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setTogglingFav(true);
    try {
      await updateVaultItem(item.id, { favorite: !item.favorite });
      onRefresh();
    } finally {
      setTogglingFav(false);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit();
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  const getMaskedPreview = () => {
    switch (item.type) {
      case "password":
        return item.data.username
          ? `${item.data.username} / ••••••••`
          : "••••••••";
      case "apikey":
        return item.data.key
          ? `••••••••${item.data.key.slice(-4)}`
          : "••••••••";
      case "creditcard":
        return item.data.number
          ? `•••• •••• •••• ${item.data.number.slice(-4)}`
          : "•••• •••• •••• ••••";
      case "note":
        return item.data.content
          ? item.data.content.length > 60
            ? item.data.content.slice(0, 60) + "..."
            : item.data.content
          : "No content";
      case "personal":
        return item.data.fullName || item.data.email || "No details";
      default:
        return "••••••••";
    }
  };

  return (
    <div
      onClick={onClick}
      style={{
        background: "rgba(20, 20, 20, 0.7)",
        border: "1px solid rgba(255, 255, 255, 0.06)",
        padding: "20px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(25, 25, 25, 0.85)";
        e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.2)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(20, 20, 20, 0.7)";
        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {/* Top Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "12px",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: `${color}15`,
            borderRadius: "0px",
          }}
        >
          <Icon style={{ width: "18px", height: "18px", color }} />
        </div>
        <span
          style={{
            flex: 1,
            fontFamily: "'GeistMono', monospace",
            fontSize: "14px",
            fontWeight: 300,
            color: "#FFFFFF",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {item.name}
        </span>
        <button
          onClick={handleFavorite}
          disabled={togglingFav}
          style={{
            background: "none",
            border: "none",
            cursor: togglingFav ? "wait" : "pointer",
            padding: "4px",
            color: item.favorite ? "#E8C496" : "rgba(255, 255, 255, 0.3)",
            transition: "color 0.2s ease",
            opacity: togglingFav ? 0.5 : 1,
          }}
        >
          <Star
            style={{
              width: "14px",
              height: "14px",
              fill: item.favorite ? "#E8C496" : "none",
            }}
          />
        </button>
      </div>

      {/* Middle: Preview */}
      <p
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "13px",
          fontWeight: 200,
          color: "rgba(255, 255, 255, 0.5)",
          lineHeight: 1.5,
          marginBottom: "16px",
          overflow: "hidden",
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          wordBreak: "break-word",
        }}
      >
        {getMaskedPreview()}
      </p>

      {/* Bottom Row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontFamily: "'GeistMono', monospace",
            fontSize: "11px",
            color: "rgba(255, 255, 255, 0.3)",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {item.type}
        </span>
        <div style={{ display: "flex", gap: "4px" }}>
          <button
            onClick={handleCopy}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
              color: copied ? "#7CB87C" : "rgba(255, 255, 255, 0.4)",
              transition: "color 0.2s ease",
            }}
            title="Copy"
          >
            {copied ? (
              <Check style={{ width: "14px", height: "14px" }} />
            ) : (
              <Copy style={{ width: "14px", height: "14px" }} />
            )}
          </button>
          <button
            onClick={handleEdit}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
              color: "rgba(255, 255, 255, 0.4)",
              transition: "color 0.2s ease",
            }}
            title="Edit"
          >
            <Edit2 style={{ width: "14px", height: "14px" }} />
          </button>
          <button
            onClick={handleDelete}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
              color: "rgba(255, 255, 255, 0.4)",
              transition: "color 0.2s ease",
            }}
            title="Delete"
          >
            <Trash2 style={{ width: "14px", height: "14px" }} />
          </button>
        </div>
      </div>
    </div>
  );
}
