"use strict";

const cascadeForeignKeys = [
  {
    table: "serialized_items",
    constraint: "fk_serialized_items_product",
    column: "product_id",
    referencesTable: "products",
  },
  {
    table: "serialized_items",
    constraint: "fk_serialized_items_warehouse",
    column: "warehouse_id",
    referencesTable: "warehouses",
  },
  {
    table: "purchase_orders",
    constraint: "fk_purchase_orders_supplier",
    column: "supplier_id",
    referencesTable: "suppliers",
  },
  {
    table: "purchase_order_items",
    constraint: "fk_po_items_product",
    column: "product_id",
    referencesTable: "products",
  },
  {
    table: "sales_orders",
    constraint: "fk_sales_orders_customer",
    column: "customer_id",
    referencesTable: "customers",
  },
  {
    table: "sales_order_items",
    constraint: "fk_so_items_product",
    column: "product_id",
    referencesTable: "products",
  },
  {
    table: "stock_reservations",
    constraint: "fk_stock_reservations_product",
    column: "product_id",
    referencesTable: "products",
  },
  {
    table: "stock_reservations",
    constraint: "fk_stock_reservations_warehouse",
    column: "warehouse_id",
    referencesTable: "warehouses",
  },
  {
    table: "invoices",
    constraint: "fk_invoices_sales_order",
    column: "sales_order_id",
    referencesTable: "sales_orders",
  },
  {
    table: "invoices",
    constraint: "fk_invoices_customer",
    column: "customer_id",
    referencesTable: "customers",
  },
  {
    table: "invoice_items",
    constraint: "fk_invoice_items_product",
    column: "product_id",
    referencesTable: "products",
  },
  {
    table: "invoice_items",
    constraint: "fk_invoice_items_warehouse",
    column: "warehouse_id",
    referencesTable: "warehouses",
  },
  {
    table: "inventory_transactions",
    constraint: "fk_inventory_tx_product",
    column: "product_id",
    referencesTable: "products",
  },
  {
    table: "inventory_transactions",
    constraint: "fk_inventory_tx_warehouse",
    column: "warehouse_id",
    referencesTable: "warehouses",
  },
];

const setNullForeignKeys = [
  {
    table: "invoices",
    constraint: "fk_invoices_discount",
    column: "discount_id",
    referencesTable: "discounts",
  },
];

async function replaceForeignKey(queryInterface, definition, onDelete) {
  await queryInterface.sequelize.query(
    `ALTER TABLE \`${definition.table}\` DROP FOREIGN KEY \`${definition.constraint}\``,
  );
  await queryInterface.sequelize.query(`
    ALTER TABLE \`${definition.table}\`
    ADD CONSTRAINT \`${definition.constraint}\`
    FOREIGN KEY (\`${definition.column}\`)
    REFERENCES \`${definition.referencesTable}\` (\`id\`)
    ON UPDATE CASCADE
    ON DELETE ${onDelete}
  `);
}

module.exports = {
  async up(queryInterface) {
    for (const definition of cascadeForeignKeys) {
      await replaceForeignKey(queryInterface, definition, "CASCADE");
    }

    for (const definition of setNullForeignKeys) {
      await replaceForeignKey(queryInterface, definition, "SET NULL");
    }
  },

  async down(queryInterface) {
    for (const definition of cascadeForeignKeys) {
      await replaceForeignKey(queryInterface, definition, "RESTRICT");
    }

    for (const definition of setNullForeignKeys) {
      await replaceForeignKey(queryInterface, definition, "SET NULL");
    }
  },
};
