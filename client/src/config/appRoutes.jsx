import {
  Boxes,
  Database,
  FileText,
  KeyRound,
  LayoutDashboard,
  Package,
  PackageCheck,
  Printer,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Truck,
  Users,
  Warehouse,
  ReceiptIndianRupee,
} from "lucide-react";

import DashboardPage from "@/pages/Dashboard";

import Products from "@/pages/catalog/products";
import Categories from "@/pages/catalog/categories";
import Brands from "@/pages/catalog/brands";
import Units from "@/pages/catalog/units";
import Discounts from "@/pages/catalog/discounts";

import Inventory from "@/pages/inventory";
import Warehouses from "@/pages/inventory/warehouses";
import ProductBatches from "@/pages/inventory/batches";
import SerializedItems from "@/pages/inventory/serialized-items";
import InventoryTransactions from "@/pages/inventory/transactions";

import Suppliers from "@/pages/purchases/suppliers";
import PurchaseOrders from "@/pages/purchases/orders";

import Customers from "@/pages/sales/customers";
import SalesOrders from "@/pages/sales/orders";
import Invoices from "@/pages/sales/invoices";
import CreateInvoicePage from "@/pages/sales/invoices/Create";
import PosBilling from "@/pages/pos";
import PosBills from "@/pages/pos/list";
import SettingsPage from "@/pages/settings";
import DevPrintPreviewPage from "@/pages/dev/PrintPreview";

import UsersPage from "@/pages/access/users";
import Roles from "@/pages/access/roles";
import Permissions from "@/pages/access/permissions";

import Reports from "@/pages/reports";

export const appRoutes = [
  {
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
    element: <DashboardPage />,
  },
  {
    label: "Catalog",
    path: "/products",
    icon: Package,
    children: [
      {
        label: "Products",
        index: true,
        path: "/products",
        permission: "products.read",
        element: <Products />,
      },
      {
        label: "Categories",
        path: "/products/categories",
        routePath: "categories",
        permission: "categories.read",
        element: <Categories />,
      },
      {
        label: "Brands",
        path: "/products/brands",
        routePath: "brands",
        permission: "brands.read",
        element: <Brands />,
      },
      {
        label: "Units",
        path: "/products/units",
        routePath: "units",
        permission: "units.read",
        element: <Units />,
      },
      {
        label: "Discounts",
        path: "/products/discounts",
        routePath: "discounts",
        permission: "discounts.read",
        element: <Discounts />,
      },
    ],
  },
  {
    label: "Inventory",
    path: "/inventory",
    icon: Boxes,
    children: [
      {
        label: "Stock",
        index: true,
        path: "/inventory",
        permission: "inventory.read",
        element: <Inventory />,
      },
      {
        label: "Warehouses",
        path: "/inventory/warehouses",
        routePath: "warehouses",
        icon: Warehouse,
        permission: "warehouses.read",
        element: <Warehouses />,
      },
      {
        label: "Batches",
        path: "/inventory/batches",
        routePath: "batches",
        icon: Tags,
        permission: "product-batches.read",
        element: <ProductBatches />,
      },
      {
        label: "Serials",
        path: "/inventory/serials",
        routePath: "serials",
        icon: PackageCheck,
        permission: "serialized-items.read",
        element: <SerializedItems />,
      },
      {
        label: "Stock Ledger",
        path: "/inventory/transactions",
        routePath: "transactions",
        icon: FileText,
        permission: "inventory-transactions.read",
        element: <InventoryTransactions />,
      },
    ],
  },
  {
    label: "Purchasing",
    path: "/purchases",
    icon: Truck,
    children: [
      {
        label: "Suppliers",
        index: true,
        path: "/purchases",
        permission: "suppliers.read",
        element: <Suppliers />,
      },
      {
        label: "Purchase Orders",
        path: "/purchases/orders",
        routePath: "orders",
        permission: "purchase-orders.read",
        element: <PurchaseOrders />,
      },
    ],
  },
  {
    label: "Sales",
    path: "/sales",
    icon: ShoppingCart,
    children: [
      {
        label: "Customers",
        index: true,
        path: "/sales",
        permission: "customers.read",
        element: <Customers />,
      },
      {
        label: "Sales Orders",
        path: "/sales/orders",
        routePath: "orders",
        permission: "sales-orders.read",
        element: <SalesOrders />,
      },
      {
        label: "Invoices",
        path: "/sales/invoices",
        routePath: "invoices",
        icon: Receipt,
        permission: "invoices.read",
        element: <Invoices />,
      },
      {
        label: "New Invoice",
        path: "/sales/invoices/new",
        routePath: "invoices/new",
        permission: "invoices.create",
        hidden: true,
        element: <CreateInvoicePage />,
      },
    ],
  },
  {
    label: "POS",
    path: "/pos",
    icon: ReceiptIndianRupee,
    permission: "invoices.read",
    element: <PosBills />,
  },
  {
    label: "New Bill",
    path: "/pos/bill",
    icon: Receipt,
    permission: "invoices.create",
    hidden: true,
    element: <PosBilling />,
  },
  {
    label: "Print Development",
    path: "/dev/print-preview",
    icon: Printer,
    permission: "settings.read",
    hidden: true,
    element: <DevPrintPreviewPage />,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: FileText,
    permission: "reports.read",
    element: <Reports />,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
    children: [
      {
        label: "Business Details",
        index: true,
        path: "/settings",
        permission: "settings.read",
        element: <SettingsPage page="business" />,
      },
      {
        label: "Bill Settings",
        path: "/settings/bill",
        routePath: "bill",
        permission: "settings.read",
        element: <SettingsPage page="billFormat" />,
      },
      {
        label: "Invoice Settings",
        path: "/settings/invoice",
        routePath: "invoice",
        permission: "settings.read",
        element: <SettingsPage page="invoice" />,
      },
      {
        label: "Printer Settings",
        path: "/settings/printer",
        routePath: "printer",
        permission: "settings.read",
        element: <SettingsPage page="printing" />,
      },
      {
        label: "Footer",
        path: "/settings/footer",
        routePath: "footer",
        permission: "settings.read",
        element: <SettingsPage page="footer" />,
      },
      {
        label: "Database",
        path: "/settings/database",
        routePath: "database",
        icon: Database,
        permission: "settings.read",
        element: <SettingsPage page="database" />,
      },
    ],
  },
  {
    label: "Access",
    path: "/access",
    icon: ShieldCheck,
    children: [
      {
        label: "Users",
        index: true,
        path: "/access",
        icon: Users,
        permission: "users.read",
        element: <UsersPage />,
      },
      {
        label: "Roles",
        path: "/access/roles",
        routePath: "roles",
        icon: KeyRound,
        permission: "roles.read",
        element: <Roles />,
      },
      {
        label: "Permissions",
        path: "/access/permissions",
        routePath: "permissions",
        permission: "permissions.read",
        element: <Permissions />,
      },
    ],
  },
];
