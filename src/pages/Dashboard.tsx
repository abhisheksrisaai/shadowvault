import { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  Search,
  Plus,
  Menu,
  X,
  Lock,
  Key,
  FileText,
  CreditCard,
  User,
  Shield,
  Loader2,
  AlertCircle,
} from "lucide-react";
import VaultItemCard from "@/components/VaultItemCard";
import AddEditItemDialog from "@/components/AddEditItemDialog";
import ItemDetailDialog from "@/components/ItemDetailDialog";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import AppNavigation from "@/components/AppNavigation";
import {
  listVaultItems,
  deleteVaultItem,
  type VaultItem,
  type VaultItemType,
} from "@/lib/vault-service";

const categoryFilters = [
  { type: "all" as const, label: "All Items", icon: Shield },
  { type: "password" as const, label: "Passwords", icon: Lock },
  { type: "apikey" as const, label: "API Keys", icon: Key },
  { type: "creditcard" as const, label: "Credit Cards", icon: CreditCard },
  { type: "note" as const, label: "Secure Notes", icon: FileText },
  { type: "personal" as const, label: "Personal Info", icon: User },
];

const categoryTitleMap: Record<string, string> = {
  all: "Your Vault",
  password: "Passwords",
  apikey: "API Keys",
  creditcard: "Credit Cards",
  note: "Secure Notes",
  personal: "Personal Info",
};

const typeColorMap: Record<string, string> = {
  password: "#E8C496",
  apikey: "#96B8E8",
  creditcard: "#E89696",
  note: "#B8E896",
  personal: "#C8A0E0",
};

export default function Dashboard() {
  useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const { user } = useAuth();
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<VaultItem | null>(null);
  const [editItem, setEditItem] = useState<VaultItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<VaultItem | null>(null);
  const [items, setItems] = useState<VaultItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isTablet = useMediaQuery("(max-width: 1024px)");

    useEffect(() => {
    document.title = "Dashboard - ShadowVault";
  }, []);

  const fetchItems = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError("");
    try {
      const data = await listVaultItems(
        user.uid,
        selectedType === "all" ? undefined : (selectedType as VaultItemType),
      );
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load vault");
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [user, selectedType]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const query = searchQuery.toLowerCase();
    return items.filter((item) => item.name.toLowerCase().includes(query));
  }, [items, searchQuery]);

  const handleDelete = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    try {
      await deleteVaultItem(deleteItem.id);
      setDeleteItem(null);
      fetchItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg, #0A0A0A 0%, #111111 50%, #0A0A0A 100%)",
      }}
    >
      <AppNavigation />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : isTablet ? "220px 1fr" : "260px 1fr",
          gap: "0px",
          paddingTop: "64px",
          minHeight: "100vh",
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        {/* Mobile Sidebar Overlay */}
        {isMobile && mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              zIndex: 40,
            }}
          />
        )}

        {/* Sidebar */}
        <aside
          style={{
            background: "rgba(15, 15, 15, 0.85)",
            backdropFilter: "blur(12px)",
            borderRight: "1px solid rgba(255, 255, 255, 0.08)",
            padding: isMobile ? "24px 16px" : "24px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            ...(isMobile
              ? {
                  position: "fixed",
                  top: "64px",
                  left: 0,
                  bottom: 0,
                  width: "280px",
                  zIndex: 45,
                  transform: mobileSidebarOpen
                    ? "translateX(0)"
                    : "translateX(-100%)",
                  transition: "transform 0.3s ease",
                }
              : {}),
          }}
        >
          {/* Mobile Sidebar Header */}
          {isMobile && (
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                onClick={() => setMobileSidebarOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(255,255,255,0.5)",
                  cursor: "pointer",
                  padding: "4px",
                }}
              >
                <X style={{ width: "18px", height: "18px" }} />
              </button>
            </div>
          )}

          {/* Search */}
          <div style={{ position: "relative" }}>
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{
                width: "16px",
                height: "16px",
                color: "rgba(255, 255, 255, 0.5)",
              }}
            />
            <input
              type="text"
              placeholder="Search vault..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                height: "44px",
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                color: "#FFFFFF",
                paddingLeft: "36px",
                paddingRight: "12px",
                fontFamily: "'GeistMono', monospace",
                fontSize: "13px",
                fontWeight: 300,
                outline: "none",
                transition: "border-color 0.3s ease",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "rgba(212, 165, 116, 0.4)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
              }}
            />
          </div>

          {/* Category Filters */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "2px",
            }}
          >
            {categoryFilters.map((filter) => {
              const Icon = filter.icon;
              const isActive = selectedType === filter.type;
              return (
                <button
                  key={filter.type}
                  onClick={() => {
                    setSelectedType(filter.type);
                    if (isMobile) setMobileSidebarOpen(false);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 14px",
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "13px",
                    fontWeight: 300,
                    color: isActive ? "#E8C496" : "rgba(255, 255, 255, 0.7)",
                    background: isActive
                      ? "rgba(212, 165, 116, 0.1)"
                      : "transparent",
                    border: "none",
                    borderLeft: isActive
                      ? "2px solid #E8C496"
                      : "2px solid transparent",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    textAlign: "left",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = "#FFFFFF";
                      e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.03)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  <Icon style={{ width: "16px", height: "16px" }} />
                  <span style={{ flex: 1 }}>{filter.label}</span>
                  {filter.type === "all" && (
                    <span
                      style={{
                        fontSize: "11px",
                        color: "rgba(255, 255, 255, 0.4)",
                      }}
                    >
                      {items.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Add Item Button */}
          <button
            onClick={() => {
              setIsAddDialogOpen(true);
              if (isMobile) setMobileSidebarOpen(false);
            }}
            style={{
              marginTop: "auto",
              width: "100%",
              height: "44px",
              background: "#D4A574",
              border: "none",
              color: "#0A0A0A",
              fontFamily: "'GeistMono', monospace",
              fontSize: "13px",
              fontWeight: 400,
              letterSpacing: "0.5px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              transition: "background 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#E8C496";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#D4A574";
            }}
          >
            <Plus style={{ width: "16px", height: "16px" }} />
            Add Item
          </button>
        </aside>

        {/* Main Content */}
        <main
          style={{
            padding: isMobile ? "24px 16px" : "40px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "32px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {/* Mobile Menu Toggle */}
              {isMobile && (
                <button
                  onClick={() => setMobileSidebarOpen(true)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.7)",
                    cursor: "pointer",
                    padding: "4px",
                  }}
                >
                  <Menu style={{ width: "20px", height: "20px" }} />
                </button>
              )}
              <h1
                style={{
                  fontFamily: "'EB Garamond', serif",
                  fontWeight: 400,
                  fontSize: isMobile ? "26px" : "32px",
                  color: "#FFFFFF",
                  letterSpacing: "-0.01em",
                }}
              >
                {categoryTitleMap[selectedType] || "Your Vault"}
              </h1>
            </div>
          </div>

          {error && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(196, 120, 120, 0.1)",
                border: "1px solid rgba(196, 120, 120, 0.3)",
                padding: "10px 14px",
                marginBottom: "16px",
                fontFamily: "'GeistMono', monospace",
                fontSize: "12px",
                color: "#C47878",
              }}
            >
              <AlertCircle
                style={{ width: "14px", height: "14px", flexShrink: 0 }}
              />
              {error}
            </div>
          )}

          {isLoading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "300px",
                gap: "12px",
              }}
            >
              <Loader2
                style={{
                  width: "16px",
                  height: "16px",
                  color: "#E8C496",
                  animation: "spin 1s linear infinite",
                }}
              />
              <span
                style={{
                  fontFamily: "'GeistMono', monospace",
                  fontSize: "13px",
                  color: "rgba(255, 255, 255, 0.5)",
                  letterSpacing: "2px",
                }}
              >
                Loading...
              </span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: isMobile ? "60px 0" : "100px 0",
                gap: "20px",
              }}
            >
              <Shield
                style={{
                  width: "64px",
                  height: "64px",
                  color: "#E8C496",
                  opacity: 0.5,
                }}
              />
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "16px",
                  fontWeight: 200,
                  color: "rgba(255, 255, 255, 0.5)",
                }}
              >
                {searchQuery
                  ? "No items match your search"
                  : "Your vault is empty. Add your first secret."}
              </p>
              {!searchQuery && (
                <button
                  onClick={() => setIsAddDialogOpen(true)}
                  style={{
                    padding: "10px 24px",
                    background: "rgba(212, 165, 116, 0.15)",
                    border: "1px solid rgba(212, 165, 116, 0.3)",
                    color: "#E8C496",
                    fontFamily: "'GeistMono', monospace",
                    fontSize: "13px",
                    fontWeight: 300,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(212, 165, 116, 0.25)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background =
                      "rgba(212, 165, 116, 0.15)";
                  }}
                >
                  Add Your First Item
                </button>
              )}
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile
                  ? "1fr"
                  : "repeat(auto-fill, minmax(320px, 1fr))",
                gap: "16px",
              }}
            >
              {filteredItems.map((item) => (
                <VaultItemCard
                  key={item.id}
                  item={item}
                  color={typeColorMap[item.type] || "#E8C496"}
                  onClick={() => setDetailItem(item)}
                  onEdit={() => setEditItem(item)}
                  onDelete={() => setDeleteItem(item)}
                  onRefresh={fetchItems}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Dialogs */}
      <AddEditItemDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        mode="create"
        onRefresh={fetchItems}
      />

      {editItem && (
        <AddEditItemDialog
          open={!!editItem}
          onOpenChange={(open) => !open && setEditItem(null)}
          mode="edit"
          item={editItem}
          onRefresh={fetchItems}
        />
      )}

      {detailItem && (
        <ItemDetailDialog
          open={!!detailItem}
          onOpenChange={(open) => !open && setDetailItem(null)}
          item={detailItem}
          color={typeColorMap[detailItem.type] || "#E8C496"}
          onEdit={() => {
            setDetailItem(null);
            setEditItem(detailItem);
          }}
          onDelete={() => {
            setDetailItem(null);
            setDeleteItem(detailItem);
          }}
        />
      )}

      <DeleteConfirmDialog
        open={!!deleteItem}
        onOpenChange={(open) => !open && setDeleteItem(null)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
