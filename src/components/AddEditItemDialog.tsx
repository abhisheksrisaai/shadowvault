import { useState, useEffect } from "react";
import {
  Lock,
  Key,
  FileText,
  CreditCard,
  User,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useAuth } from "@/hooks/useAuth";
import {
  createVaultItem,
  updateVaultItem,
  type VaultItem,
} from "@/lib/vault-service";
import SmartPastePanel from "./SmartPastePanel";
import type { ParsedCredential } from "@/lib/credential-parser";

const itemTypes = [
  { type: "password" as const, label: "Password", icon: Lock },
  { type: "apikey" as const, label: "API Key", icon: Key },
  { type: "creditcard" as const, label: "Credit Card", icon: CreditCard },
  { type: "note" as const, label: "Note", icon: FileText },
  { type: "personal" as const, label: "Personal", icon: User },
];

const typeColorMap: Record<string, string> = {
  password: "#E8C496",
  apikey: "#96B8E8",
  creditcard: "#E89696",
  note: "#B8E896",
  personal: "#C8A0E0",
};

interface AddEditItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  item?: VaultItem;
  onRefresh: () => void;
}

interface FormData {
  name: string;
  username: string;
  password: string;
  website: string;
  key: string;
  service: string;
  cardholder: string;
  number: string;
  expiry: string;
  cvv: string;
  content: string;
  title: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
}

const initialFormData: FormData = {
  name: "",
  username: "",
  password: "",
  website: "",
  key: "",
  service: "",
  cardholder: "",
  number: "",
  expiry: "",
  cvv: "",
  content: "",
  title: "",
  fullName: "",
  email: "",
  phone: "",
  address: "",
  notes: "",
};

export default function AddEditItemDialog({
  open,
  onOpenChange,
  mode,
  item,
  onRefresh,
}: AddEditItemDialogProps) {
  const { user } = useAuth();
  const [selectedType, setSelectedType] = useState<string>(
    item?.type || "password",
  );
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [showPassword, setShowPassword] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [showCvv, setShowCvv] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open && item && mode === "edit") {
      setSelectedType(item.type);
      setFormData({
        ...initialFormData,
        name: item.name,
        ...item.data,
      });
    } else if (open && mode === "create") {
      setSelectedType("password");
      resetForm();
    }
  }, [open, item, mode]);

  function resetForm() {
    setFormData(initialFormData);
    setShowPassword(false);
    setShowKey(false);
    setShowCvv(false);
    setError("");
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const getDataForType = (): Record<string, string> => {
    const data: Record<string, string> = {};
    switch (selectedType) {
      case "password":
        if (formData.username) data.username = formData.username;
        if (formData.password) data.password = formData.password;
        if (formData.website) data.website = formData.website;
        if (formData.notes) data.notes = formData.notes;
        break;
      case "apikey":
        if (formData.key) data.key = formData.key;
        if (formData.service) data.service = formData.service;
        if (formData.notes) data.notes = formData.notes;
        break;
      case "creditcard":
        if (formData.cardholder) data.cardholder = formData.cardholder;
        if (formData.number) data.number = formData.number;
        if (formData.expiry) data.expiry = formData.expiry;
        if (formData.cvv) data.cvv = formData.cvv;
        if (formData.notes) data.notes = formData.notes;
        break;
      case "note":
        if (formData.content) data.content = formData.content;
        break;
      case "personal":
        if (formData.fullName) data.fullName = formData.fullName;
        if (formData.email) data.email = formData.email;
        if (formData.phone) data.phone = formData.phone;
        if (formData.address) data.address = formData.address;
        if (formData.notes) data.notes = formData.notes;
        break;
    }
    return data;
  };

  const handleDetect = (result: ParsedCredential) => {
    setSelectedType(result.type);
    setFormData((prev) => ({
      ...prev,
      name: result.name || prev.name,
      username: result.fields.username ?? prev.username,
      password: result.fields.password ?? prev.password,
      website: result.fields.website ?? prev.website,
      key: result.fields.key ?? prev.key,
      service: result.fields.service ?? prev.service,
      cardholder: result.fields.cardholder ?? prev.cardholder,
      number: result.fields.number ?? prev.number,
      expiry: result.fields.expiry ?? prev.expiry,
      cvv: result.fields.cvv ?? prev.cvv,
      content: result.fields.content ?? prev.content,
      fullName: result.fields.fullName ?? prev.fullName,
      email: result.fields.email ?? prev.email,
      phone: result.fields.phone ?? prev.phone,
      address: result.fields.address ?? prev.address,
      notes: result.fields.notes ?? prev.notes,
    }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const name = formData.name;
    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    if (!user) {
      setError("You must be logged in");
      return;
    }

    const data = getDataForType();
    setIsSubmitting(true);

    try {
      if (mode === "create") {
        await createVaultItem({
          user_id: user.id,
          type: selectedType as any,
          name,
          data,
          favorite: false,
        });
      } else if (item) {
        await updateVaultItem(item.id, { name, data });
      }
      onRefresh();
      onOpenChange(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    height: "44px",
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#FFFFFF",
    padding: "0 12px",
    fontFamily: "'GeistMono', monospace",
    fontSize: "13px",
    fontWeight: 300,
    outline: "none",
    transition: "border-color 0.3s ease",
  };

  const textareaStyle: React.CSSProperties = {
    ...inputStyle,
    height: "auto",
    minHeight: "80px",
    padding: "12px",
    resize: "vertical",
  };

  const renderFields = () => {
    switch (selectedType) {
      case "password":
        return (
          <>
            <FormField label="Name" required>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Gmail"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
                required
              />
            </FormField>
            <FormField label="Username">
              <input
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="user@example.com"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <FormField label="Password" required>
              <div style={{ position: "relative" }}>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  style={{ ...inputStyle, paddingRight: "40px" }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(212, 165, 116, 0.4)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(255, 255, 255, 0.08)";
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    color: "rgba(255, 255, 255, 0.4)",
                  }}
                >
                  {showPassword ? (
                    <EyeOff style={{ width: "16px", height: "16px" }} />
                  ) : (
                    <Eye style={{ width: "16px", height: "16px" }} />
                  )}
                </button>
              </div>
            </FormField>
            <FormField label="Website / URL">
              <input
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="https://..."
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <FormField label="Notes">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional notes..."
                style={textareaStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
          </>
        );

      case "apikey":
        return (
          <>
            <FormField label="Name" required>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Stripe API Key"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
                required
              />
            </FormField>
            <FormField label="Key" required>
              <div style={{ position: "relative" }}>
                <textarea
                  name="key"
                  value={formData.key}
                  onChange={handleChange}
                  placeholder="sk-..."
                  style={{
                    ...textareaStyle,
                    minHeight: "60px",
                    paddingRight: "40px",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(212, 165, 116, 0.4)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(255, 255, 255, 0.08)";
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "12px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    color: "rgba(255, 255, 255, 0.4)",
                  }}
                >
                  {showKey ? (
                    <EyeOff style={{ width: "16px", height: "16px" }} />
                  ) : (
                    <Eye style={{ width: "16px", height: "16px" }} />
                  )}
                </button>
              </div>
            </FormField>
            <FormField label="Service / Provider">
              <input
                name="service"
                value={formData.service}
                onChange={handleChange}
                placeholder="e.g. Stripe"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <FormField label="Notes">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional notes..."
                style={textareaStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
          </>
        );

      case "creditcard":
        return (
          <>
            <FormField label="Card Name" required>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. My Visa"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
                required
              />
            </FormField>
            <FormField label="Cardholder Name">
              <input
                name="cardholder"
                value={formData.cardholder}
                onChange={handleChange}
                placeholder="John Doe"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <FormField label="Card Number">
              <input
                name="number"
                value={formData.number}
                onChange={handleChange}
                placeholder="1234 5678 9012 3456"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <FormField label="Expiry (MM/YY)">
                <input
                  name="expiry"
                  value={formData.expiry}
                  onChange={handleChange}
                  placeholder="12/26"
                  style={inputStyle}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(212, 165, 116, 0.4)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(255, 255, 255, 0.08)";
                  }}
                />
              </FormField>
              <FormField label="CVV">
                <div style={{ position: "relative" }}>
                  <input
                    name="cvv"
                    type={showCvv ? "text" : "password"}
                    value={formData.cvv}
                    onChange={handleChange}
                    placeholder="123"
                    style={{ ...inputStyle, paddingRight: "40px" }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor =
                        "rgba(212, 165, 116, 0.4)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor =
                        "rgba(255, 255, 255, 0.08)";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCvv(!showCvv)}
                    style={{
                      position: "absolute",
                      right: "8px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: "4px",
                      color: "rgba(255, 255, 255, 0.4)",
                    }}
                  >
                    {showCvv ? (
                      <EyeOff style={{ width: "16px", height: "16px" }} />
                    ) : (
                      <Eye style={{ width: "16px", height: "16px" }} />
                    )}
                  </button>
                </div>
              </FormField>
            </div>
            <FormField label="Notes">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional notes..."
                style={textareaStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
          </>
        );

      case "note":
        return (
          <>
            <FormField label="Title" required>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Note title"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
                required
              />
            </FormField>
            <FormField label="Content" required>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                placeholder="Write your secure note here..."
                style={{ ...textareaStyle, minHeight: "160px" }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
                required
              />
            </FormField>
          </>
        );

      case "personal":
        return (
          <>
            <FormField label="Title" required>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. My Info"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
                required
              />
            </FormField>
            <FormField label="Full Name">
              <input
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <FormField label="Email">
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <FormField label="Phone">
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 234 567 8900"
                style={inputStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <FormField label="Address">
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Your address..."
                style={textareaStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
            <FormField label="Notes">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional notes..."
                style={textareaStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                }}
              />
            </FormField>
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
            maxWidth: "520px",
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
            <Dialog.Title
              style={{
                fontFamily: "'EB Garamond', serif",
                fontWeight: 400,
                fontSize: "24px",
                color: "#FFFFFF",
                margin: 0,
              }}
            >
              {mode === "create" ? "Add New Secret" : "Edit Secret"}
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
                <X style={{ width: "20px", height: "20px" }} />
              </button>
            </Dialog.Close>
          </div>

          {/* Type Selector */}
          {mode === "create" && (
            <div
              style={{
                display: "flex",
                gap: "8px",
                marginBottom: "24px",
                flexWrap: "wrap",
              }}
            >
              {itemTypes.map((t) => {
                const TypeIcon = t.icon;
                const isActive = selectedType === t.type;
                return (
                  <button
                    key={t.type}
                    type="button"
                    onClick={() => setSelectedType(t.type)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 14px",
                      fontFamily: "'GeistMono', monospace",
                      fontSize: "12px",
                      fontWeight: 300,
                      background: isActive
                        ? typeColorMap[t.type] + "25"
                        : "rgba(255, 255, 255, 0.03)",
                      border: isActive
                        ? `1px solid ${typeColorMap[t.type]}60`
                        : "1px solid rgba(255, 255, 255, 0.08)",
                      color: isActive
                        ? typeColorMap[t.type]
                        : "rgba(255, 255, 255, 0.5)",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <TypeIcon style={{ width: "14px", height: "14px" }} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          )}

          {error && (
            <div
              style={{
                background: "rgba(196, 120, 120, 0.1)",
                border: "1px solid rgba(196, 120, 120, 0.3)",
                padding: "10px 14px",
                marginBottom: "16px",
                fontFamily: "'GeistMono', monospace",
                fontSize: "12px",
                color: "#C47878",
              }}
            >
              {error}
            </div>
          )}

          <SmartPastePanel onDetect={handleDetect} />

          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              {renderFields()}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
                marginTop: "24px",
              }}
            >
              <Dialog.Close asChild>
                <button
                  type="button"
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
                    e.currentTarget.style.borderColor =
                      "rgba(255, 255, 255, 0.2)";
                    e.currentTarget.style.color = "#FFFFFF";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(255, 255, 255, 0.1)";
                    e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
                  }}
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  padding: "10px 24px",
                  background: "#D4A574",
                  border: "none",
                  color: "#0A0A0A",
                  fontFamily: "'GeistMono', monospace",
                  fontSize: "13px",
                  fontWeight: 400,
                  cursor: isSubmitting ? "wait" : "pointer",
                  opacity: isSubmitting ? 0.7 : 1,
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isSubmitting)
                    e.currentTarget.style.background = "#E8C496";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#D4A574";
                }}
              >
                {isSubmitting
                  ? "Saving..."
                  : mode === "create"
                    ? "Save Secret"
                    : "Update Secret"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        style={{
          fontFamily: "'GeistMono', monospace",
          fontSize: "11px",
          fontWeight: 300,
          color: "rgba(255, 255, 255, 0.5)",
          textTransform: "uppercase",
          letterSpacing: "1px",
          marginBottom: "6px",
          display: "block",
        }}
      >
        {label}
        {required && (
          <span style={{ color: "#E8C496", marginLeft: "4px" }}>*</span>
        )}
      </label>
      {children}
    </div>
  );
}
