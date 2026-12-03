import React, { useState } from "react";
import { NavLink, useLocation, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  // FolderTree,
  // Users,
  // Store,
  // Tag,
  // Star,
  // Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { IoPerson } from "react-icons/io5";

interface VendorSidebarProps {
  toggleBtn: boolean;
  onToggleSidebar: () => void;
}

interface SubLink {
  to: string;
  label: string;
  badge?: string | number;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  to?: string;
  badge?: string | number;
  subLinks?: SubLink[];
}

const VendorSidebar: React.FC<VendorSidebarProps> = ({
  toggleBtn,
  onToggleSidebar,
}) => {
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const navLinks: NavItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      subLinks: [
        { to: "/", label: "Overview" },
        // { to: "/analytics", label: "Sales & Analytics" },
      ],
    },
    {
      id: "products",
      label: "Products",
      icon: Package,
      subLinks: [
        { to: "/my-product", label: "All Products" },
        { to: "/product-form", label: "Add Product" },
        // { to: "/inventory", label: "Low Stock", badge: "Low" },
      ],
    },
    // {
    //   id: "categories",
    //   to: "/categories",
    //   label: "Categories",
    //   icon: FolderTree,
    // },
    {
      id: "orders",
      label: "Orders",
      icon: ShoppingCart,
      badge: 12,
      subLinks: [
        { to: "/order", label: "All Orders", badge: 12 },
        // { to: "/returns", label: "Returns & Refunds" },
      ],
    },
    // {
    //   id: "customers",
    //   to: "/customers",
    //   label: "Customers",
    //   icon: Users,
    // },
    // {
    //   id: "vendors",
    //   label: "Vendors",
    //   icon: Store,
    //   subLinks: [
    //     { to: "/vendors", label: "All Vendors" },
    //     { to: "/vendors/approvals", label: "Approvals", badge: 3 },
    //     { to: "/vendors/payouts", label: "Payouts" },
    //   ],
    // },

    {
      id: "profile",
      to: "/profile",
      label: "Profile",
      icon: IoPerson,
    },
    // {
    //   id: "settings",
    //   label: "Settings",
    //   icon: Settings,
    //   subLinks: [
    //     { to: "/settings", label: "General" },
    //     { to: "/settings/payments", label: "Payments" },
    //     { to: "/settings/shipping", label: "Shipping" },
    //     { to: "/settings/staff", label: "Staff & Roles" },
    //   ],
    // },
  ];

  const toggleSubMenu = (id: string, isParentActive: boolean) => {
    setOpenMenus((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? isParentActive),
    }));
  };

  const handleLinkClick = () => {
    if (toggleBtn) {
      onToggleSidebar();
    }
  };

  const onLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <>
      {/* ========================================== */}
      {/* 1. MOBILE TOP HEADER (Visible < lg)        */}
      {/* ========================================== */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-30 flex items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <img
            src="https://res.cloudinary.com/daqmey5dq/image/upload/v1791612665/fexa-dark-logo.svg"
            alt="FEXA Logo"
            className="h-8 w-auto"
          />
        </Link>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle Navigation Menu"
          className="p-2 rounded-lg text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors focus:outline-none"
        >
          {toggleBtn ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* ========================================== */}
      {/* 2. MOBILE BACKDROP OVERLAY                 */}
      {/* ========================================== */}
      {toggleBtn && (
        <div
          onClick={onToggleSidebar}
          aria-hidden="true"
          className="lg:hidden fixed inset-0 bg-gray-900/50 backdrop-blur-xs z-40 transition-opacity"
        />
      )}

      {/* ========================================== */}
      {/* 3. SIDEBAR (Fixed Desktop & Drawer Mobile) */}
      {/* ========================================== */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          toggleBtn ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header / Brand */}
        <div className="border-b-2 border-emerald-200 flex justify-between items-center px-4 py-3.5 shrink-0">
          <Link to="/" onClick={handleLinkClick}>
            <img
              src="https://res.cloudinary.com/daqmey5dq/image/upload/v1791612665/fexa-dark-logo.svg"
              alt="FEXA Logo"
              width="160"
            />
          </Link>

          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Close Sidebar"
            className="lg:hidden p-1 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 flex flex-col justify-between overflow-y-auto">
          <ul className="space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const hasSubLinks = Boolean(item.subLinks?.length);
              const isParentActive = item.subLinks?.some((sub) =>
                sub.to === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(sub.to),
              );
              const isOpen = openMenus[item.id] ?? Boolean(isParentActive);

              // Single direct link (no sub-links)
              if (!hasSubLinks && item.to) {
                return (
                  <li key={item.id}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      onClick={handleLinkClick}
                      className={({ isActive }) =>
                        `text-[12.5px] uppercase tracking-wider flex items-center justify-between px-3.5 py-3 rounded-lg font-semibold transition-all ${
                          isActive
                            ? "bg-emerald-50 border-r-4 border-emerald-700 text-emerald-700"
                            : "text-slate-500 hover:bg-gray-100 hover:text-slate-800"
                        }`
                      }
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={19} className="shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              }

              // Expandable Accordion Item (with sub-links)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() =>
                      toggleSubMenu(item.id, Boolean(isParentActive))
                    }
                    className={`w-full text-[12.5px] uppercase tracking-wider flex items-center justify-between px-3.5 py-3 rounded-lg font-semibold transition-all cursor-pointer ${
                      isParentActive
                        ? "bg-emerald-50/70 text-emerald-700"
                        : "text-slate-500 hover:bg-gray-100 hover:text-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={19} className="shrink-0" />
                      <span>{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.badge && (
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${
                          isOpen
                            ? "rotate-180 text-emerald-700"
                            : "text-slate-400"
                        }`}
                      />
                    </div>
                  </button>

                  {/* Sub-links List */}
                  {isOpen && item.subLinks && (
                    <ul className="mt-1 ml-4 pl-3 border-l-2 border-emerald-100 space-y-1">
                      {item.subLinks.map((sub) => (
                        <li key={sub.to}>
                          <NavLink
                            to={sub.to}
                            end={sub.to === "/"}
                            onClick={handleLinkClick}
                            className={({ isActive }) =>
                              `text-[12px] flex items-center justify-between px-3 py-2 rounded-md font-medium transition-all ${
                                isActive
                                  ? "bg-emerald-50 border-r-4 border-emerald-700 text-emerald-700 font-semibold"
                                  : "text-slate-500 hover:bg-gray-100 hover:text-slate-800"
                              }`
                            }
                          >
                            <span>{sub.label}</span>
                            {sub.badge && (
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                  sub.badge === "Low"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-emerald-100 text-emerald-700"
                                }`}
                              >
                                {sub.badge}
                              </span>
                            )}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Logout Action */}
          <div className="pt-4 mt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg py-2.5 px-4 font-semibold text-xs tracking-wider uppercase transition-colors cursor-pointer active:scale-98"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
};

export default VendorSidebar;
