import { authRouter } from "./modules/auth/auth.routes.js";
import { brandsRouter } from "./modules/brands/brands.routes.js";
import { categoriesRouter } from "./modules/categories/categories.routes.js";
import { customersRouter } from "./modules/customers/customers.routes.js";
import { discountsRouter } from "./modules/discounts/discounts.routes.js";
import { inventoryRouter } from "./modules/inventory/inventory.routes.js";
import { inventoryTransactionsRouter } from "./modules/inventory-transactions/inventory-transactions.routes.js";
import { invoicesRouter } from "./modules/invoices/invoices.routes.js";
import { permissionsRouter } from "./modules/permissions/permissions.routes.js";
import { posBillsRouter } from "./modules/pos-bills/pos-bills.routes.js";
import { productBatchesRouter } from "./modules/product-batches/product-batches.routes.js";
import { productsRouter } from "./modules/products/products.routes.js";
import { purchaseOrdersRouter } from "./modules/purchase-orders/purchase-orders.routes.js";
import { reportsRouter } from "./modules/reports/reports.routes.js";
import { rolesRouter } from "./modules/roles/roles.routes.js";
import { salesOrdersRouter } from "./modules/sales-orders/sales-orders.routes.js";
import { serializedItemsRouter } from "./modules/serialized-items/serialized-items.routes.js";
import { settingsRouter } from "./modules/settings/settings.routes.js";
import { setupRouter } from "./modules/setup/setup.routes.js";
import { stockReservationsRouter } from "./modules/stock-reservations/stock-reservations.routes.js";
import { suppliersRouter } from "./modules/suppliers/suppliers.routes.js";
import { unitsRouter } from "./modules/units/units.routes.js";
import { usersRouter } from "./modules/users/users.routes.js";
import { warehousesRouter } from "./modules/warehouses/warehouses.routes.js";

export const apiRoutes = [
  {
    basePath: "/api/auth",
    tag: "Auth",
    description: "Authentication and session endpoints",
    router: authRouter,
    publicPaths: ["/login", "/refresh", "/logout"],
  },
  {
    basePath: "/api/brands",
    tag: "Brands",
    description: "Product brand master data",
    router: brandsRouter,
  },
  {
    basePath: "/api/categories",
    tag: "Categories",
    description: "Product category master data",
    router: categoriesRouter,
  },
  {
    basePath: "/api/customers",
    tag: "Customers",
    description: "Customer master data",
    router: customersRouter,
  },
  {
    basePath: "/api/discounts",
    tag: "Discounts",
    description: "Discount rule master data",
    router: discountsRouter,
  },
  {
    basePath: "/api/inventory",
    tag: "Inventory",
    description: "Stock availability, adjustment, receiving, reservation, and transfer",
    router: inventoryRouter,
  },
  {
    basePath: "/api/inventory-transactions",
    tag: "Inventory Transactions",
    description: "Inventory audit ledger",
    router: inventoryTransactionsRouter,
  },
  {
    basePath: "/api/invoices",
    tag: "Invoices",
    description: "Invoice, item, payment, hold, confirm, and refund endpoints",
    router: invoicesRouter,
  },
  {
    basePath: "/api/permissions",
    tag: "Permissions",
    description: "Permission management endpoints",
    router: permissionsRouter,
  },
  {
    basePath: "/api/pos-bills",
    tag: "POS Bills",
    description: "Point-of-sale billing endpoints",
    router: posBillsRouter,
  },
  {
    basePath: "/api/product-batches",
    tag: "Product Batches",
    description: "Product batch master data",
    router: productBatchesRouter,
  },
  {
    basePath: "/api/products",
    tag: "Products",
    description: "Product catalog master data",
    router: productsRouter,
  },
  {
    basePath: "/api/purchase-orders",
    tag: "Purchase Orders",
    description: "Purchase order workflow endpoints",
    router: purchaseOrdersRouter,
  },
  {
    basePath: "/api/reports",
    tag: "Reports",
    description: "Operational reports",
    router: reportsRouter,
  },
  {
    basePath: "/api/roles",
    tag: "Roles",
    description: "Role management endpoints",
    router: rolesRouter,
  },
  {
    basePath: "/api/sales-orders",
    tag: "Sales Orders",
    description: "Sales order workflow endpoints",
    router: salesOrdersRouter,
  },
  {
    basePath: "/api/serialized-items",
    tag: "Serialized Items",
    description: "Serialized item master data",
    router: serializedItemsRouter,
  },
  {
    basePath: "/api/settings",
    tag: "Settings",
    description: "Application and database maintenance settings",
    router: settingsRouter,
  },
  {
    basePath: "/api/setup",
    tag: "Setup",
    description: "Initial application setup endpoints",
    router: setupRouter,
    publicPaths: ["*"],
  },
  {
    basePath: "/api/stock-reservations",
    tag: "Stock Reservations",
    description: "Stock reservation read and workflow endpoints",
    router: stockReservationsRouter,
  },
  {
    basePath: "/api/suppliers",
    tag: "Suppliers",
    description: "Supplier master data",
    router: suppliersRouter,
  },
  {
    basePath: "/api/units",
    tag: "Units",
    description: "Product unit master data",
    router: unitsRouter,
  },
  {
    basePath: "/api/users",
    tag: "Users",
    description: "User management endpoints",
    router: usersRouter,
  },
  {
    basePath: "/api/warehouses",
    tag: "Warehouses",
    description: "Warehouse master data",
    router: warehousesRouter,
  },
];
