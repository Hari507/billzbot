import { User } from "./user.model.js";
import { Role } from "./role.model.js";
import { Permission } from "./permission.model.js";
import { UserRole } from "./user-role.model.js";
import { RolePermission } from "./role-permission.model.js";
import { AuditLog } from "./audit-log.model.js";
import { Brand } from "./brand.model.js";
import { Category } from "./category.model.js";
import { Customer } from "./customer.model.js";
import { Discount } from "./discount.model.js";
import { Inventory } from "./inventory.model.js";
import { InventoryTransaction } from "./inventory-transaction.model.js";
import { Invoice } from "./invoice.model.js";
import { InvoiceItem } from "./invoice-item.model.js";
import { InvoicePayment } from "./invoice-payment.model.js";
import { Product } from "./product.model.js";
import { ProductBatch } from "./product-batch.model.js";
import { PurchaseOrder } from "./purchase-order.model.js";
import { PurchaseOrderItem } from "./purchase-order-item.model.js";
import { RefreshToken } from "./refresh-token.model.js";
import { SalesOrder } from "./sales-order.model.js";
import { SalesOrderItem } from "./sales-order-item.model.js";
import { SerializedItem } from "./serialized-item.model.js";
import { Setting } from "./setting.model.js";
import { StockReservation } from "./stock-reservation.model.js";
import { Supplier } from "./supplier.model.js";
import { Unit } from "./unit.model.js";
import { Warehouse } from "./warehouse.model.js";

User.belongsToMany(Role, {
  as: "roles",
  through: UserRole,
  foreignKey: "userId",
  otherKey: "roleId",
});

Role.belongsToMany(User, {
  as: "users",
  through: UserRole,
  foreignKey: "roleId",
  otherKey: "userId",
});

Role.belongsToMany(Permission, {
  as: "permissions",
  through: RolePermission,
  foreignKey: "roleId",
  otherKey: "permissionId",
});

Permission.belongsToMany(Role, {
  as: "roles",
  through: RolePermission,
  foreignKey: "permissionId",
  otherKey: "roleId",
});

User.hasMany(RefreshToken, { as: "refreshTokens", foreignKey: "userId" });
RefreshToken.belongsTo(User, { as: "user", foreignKey: "userId" });
User.hasMany(AuditLog, { as: "auditLogs", foreignKey: "userId" });
AuditLog.belongsTo(User, { as: "user", foreignKey: "userId" });

Category.belongsTo(Category, {
  as: "parent",
  foreignKey: "parentId",
});

Category.hasMany(Category, {
  as: "children",
  foreignKey: "parentId",
});

Category.hasMany(Product, {
  as: "products",
  foreignKey: "categoryId",
});

Product.belongsTo(Category, {
  as: "category",
  foreignKey: "categoryId",
});

Brand.hasMany(Product, {
  as: "products",
  foreignKey: "brandId",
});

Product.belongsTo(Brand, {
  as: "brand",
  foreignKey: "brandId",
});

Unit.hasMany(Product, {
  as: "products",
  foreignKey: "unitId",
});

Product.belongsTo(Unit, {
  as: "unit",
  foreignKey: "unitId",
});

Product.hasMany(ProductBatch, { as: "batches", foreignKey: "productId" });
ProductBatch.belongsTo(Product, { as: "product", foreignKey: "productId" });

Product.hasMany(Inventory, { as: "inventory", foreignKey: "productId" });
Warehouse.hasMany(Inventory, { as: "inventory", foreignKey: "warehouseId" });
Inventory.belongsTo(Product, { as: "product", foreignKey: "productId" });
Inventory.belongsTo(Warehouse, { as: "warehouse", foreignKey: "warehouseId" });
Inventory.belongsTo(ProductBatch, { as: "batch", foreignKey: "batchId" });

Product.hasMany(SerializedItem, { as: "serializedItems", foreignKey: "productId" });
SerializedItem.belongsTo(Product, { as: "product", foreignKey: "productId" });
SerializedItem.belongsTo(Warehouse, { as: "warehouse", foreignKey: "warehouseId" });
SerializedItem.belongsTo(ProductBatch, { as: "batch", foreignKey: "batchId" });

Supplier.hasMany(PurchaseOrder, { as: "purchaseOrders", foreignKey: "supplierId" });
PurchaseOrder.belongsTo(Supplier, { as: "supplier", foreignKey: "supplierId" });
PurchaseOrder.hasMany(PurchaseOrderItem, { as: "items", foreignKey: "purchaseOrderId" });
PurchaseOrderItem.belongsTo(PurchaseOrder, { as: "purchaseOrder", foreignKey: "purchaseOrderId" });
PurchaseOrderItem.belongsTo(Product, { as: "product", foreignKey: "productId" });

Customer.hasMany(SalesOrder, { as: "salesOrders", foreignKey: "customerId" });
SalesOrder.belongsTo(Customer, { as: "customer", foreignKey: "customerId" });
SalesOrder.hasMany(SalesOrderItem, { as: "items", foreignKey: "salesOrderId" });
SalesOrderItem.belongsTo(SalesOrder, { as: "salesOrder", foreignKey: "salesOrderId" });
SalesOrderItem.belongsTo(Product, { as: "product", foreignKey: "productId" });

SalesOrderItem.hasMany(StockReservation, { as: "reservations", foreignKey: "salesOrderItemId" });
StockReservation.belongsTo(SalesOrderItem, { as: "salesOrderItem", foreignKey: "salesOrderItemId" });
StockReservation.belongsTo(Product, { as: "product", foreignKey: "productId" });
StockReservation.belongsTo(Warehouse, { as: "warehouse", foreignKey: "warehouseId" });
StockReservation.belongsTo(ProductBatch, { as: "batch", foreignKey: "batchId" });

Invoice.belongsTo(Customer, { as: "customer", foreignKey: "customerId" });
Invoice.belongsTo(SalesOrder, { as: "salesOrder", foreignKey: "salesOrderId" });
Invoice.belongsTo(User, { as: "billedBy", foreignKey: "billedByUserId" });
Invoice.hasMany(InvoiceItem, { as: "items", foreignKey: "invoiceId" });
Invoice.hasMany(InvoicePayment, { as: "payments", foreignKey: "invoiceId" });
InvoiceItem.belongsTo(Invoice, { as: "invoice", foreignKey: "invoiceId" });
InvoiceItem.belongsTo(Product, { as: "product", foreignKey: "productId" });
InvoicePayment.belongsTo(Invoice, { as: "invoice", foreignKey: "invoiceId" });
InventoryTransaction.belongsTo(Product, { as: "product", foreignKey: "productId" });
InventoryTransaction.belongsTo(Warehouse, { as: "warehouse", foreignKey: "warehouseId" });
InventoryTransaction.belongsTo(ProductBatch, { as: "batch", foreignKey: "batchId" });

export {
  Brand,
  Category,
  AuditLog,
  Customer,
  Discount,
  Inventory,
  InventoryTransaction,
  Invoice,
  InvoiceItem,
  InvoicePayment,
  Permission,
  Product,
  ProductBatch,
  PurchaseOrder,
  PurchaseOrderItem,
  RefreshToken,
  Role,
  RolePermission,
  SalesOrder,
  SalesOrderItem,
  SerializedItem,
  Setting,
  StockReservation,
  Supplier,
  Unit,
  User,
  UserRole,
  Warehouse,
};
