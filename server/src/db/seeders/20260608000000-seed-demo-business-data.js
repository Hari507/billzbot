"use strict";

const bcrypt = require("bcrypt");

const demoPassword = "Demo@12345";
const demoUserEmail = "cashier.demo@billzbot.local";
const demoRoleName = "demo-cashier";
const demoPermissionNames = [
  "customers.read",
  "customers.create",
  "products.read",
  "inventory.read",
  "pos-bills.read",
  "pos-bills.create",
  "invoices.read",
  "invoice-payments.create",
  "settings.read",
];

const suppliers = [
  {
    company_name: "Demo Apex Distributors",
    contact_name: "Rohan Mehta",
    email: "apex.demo@billzbot.local",
    phone: "+91-98765-10001",
    tax_number: "29DEMOA1234F1Z1",
    address: "12 Market Road, Bengaluru",
    status: "ACTIVE",
  },
  {
    company_name: "Demo Freshline Traders",
    contact_name: "Ananya Rao",
    email: "freshline.demo@billzbot.local",
    phone: "+91-98765-10002",
    tax_number: "29DEMOB5678F1Z2",
    address: "45 Wholesale Yard, Mysuru",
    status: "ACTIVE",
  },
  {
    company_name: "Demo NorthStar Supplies",
    contact_name: "Vikram Sethi",
    email: "northstar.demo@billzbot.local",
    phone: "+91-98765-10003",
    tax_number: "07DEMOC9012F1Z3",
    address: "88 Industrial Estate, Delhi",
    status: "INACTIVE",
  },
];

const customers = [
  {
    first_name: "Priya",
    last_name: "Nair",
    email: "priya.nair.demo@billzbot.local",
    phone: "+91-99880-20001",
    tax_number: "29DEMOCUST001",
    shipping_address: "Villa 14, Indiranagar, Bengaluru",
    billing_address: "Villa 14, Indiranagar, Bengaluru",
    status: "ACTIVE",
  },
  {
    first_name: "Arjun",
    last_name: "Kapoor",
    email: "arjun.kapoor.demo@billzbot.local",
    phone: "+91-99880-20002",
    tax_number: "29DEMOCUST002",
    shipping_address: "22 Lakeview Apartments, Pune",
    billing_address: "22 Lakeview Apartments, Pune",
    status: "ACTIVE",
  },
  {
    first_name: "Meera",
    last_name: "Iyer",
    email: "meera.iyer.demo@billzbot.local",
    phone: "+91-99880-20003",
    tax_number: null,
    shipping_address: "8 Green Street, Chennai",
    billing_address: "8 Green Street, Chennai",
    status: "ACTIVE",
  },
  {
    first_name: "Walk-in",
    last_name: "Customer",
    email: "walkin.demo@billzbot.local",
    phone: "+91-99880-20004",
    tax_number: null,
    shipping_address: "In-store pickup",
    billing_address: "In-store pickup",
    status: "ACTIVE",
  },
];

const parentCategories = [
  ["Demo Electronics", "Phones, peripherals, and compact electronics"],
  ["Demo Grocery", "Everyday packaged grocery items"],
  ["Demo Apparel", "Retail apparel and accessories"],
];

const childCategories = [
  ["Demo Electronics", "Demo Mobile Accessories", "Chargers, cables, and cases"],
  ["Demo Grocery", "Demo Beverages", "Tea, coffee, and drinks"],
  ["Demo Grocery", "Demo Staples", "Pantry essentials"],
  ["Demo Apparel", "Demo Footwear", "Shoes and comfort wear"],
];

const warehouses = [
  ["DEMO-MAIN", "Demo Main Store", "MG Road, Bengaluru"],
  ["DEMO-BACK", "Demo Backroom", "MG Road, Bengaluru - Rear storage"],
  ["DEMO-EAST", "Demo East Fulfillment", "Whitefield, Bengaluru"],
];

const brands = [
  ["DemoVolt", "Electronics and charging accessories"],
  ["DemoFresh", "Packaged grocery and beverage products"],
  ["DemoWear", "Everyday apparel and footwear"],
];

const extraUnits = [
  ["BOTTLE", "Bottle", "Bottle unit"],
  ["CARTON", "Carton", "Carton unit"],
];

const discounts = [
  {
    code: "DEMO-FEST10",
    name: "Demo Festive 10%",
    discount_scope: "INVOICE",
    discount_type: "PERCENTAGE",
    discount_value: 10,
    min_invoice_amount: 1000,
    max_discount_amount: 500,
    valid_from: "2026-01-01 00:00:00",
    valid_to: "2027-01-01 00:00:00",
    is_active: true,
  },
  {
    code: "DEMO-LINE50",
    name: "Demo Line Item Rs 50 Off",
    discount_scope: "LINE_ITEM",
    discount_type: "FLAT",
    discount_value: 50,
    min_invoice_amount: 0,
    max_discount_amount: null,
    valid_from: "2026-01-01 00:00:00",
    valid_to: "2027-01-01 00:00:00",
    is_active: true,
  },
  {
    code: "DEMO-CLEARANCE",
    name: "Demo Clearance Flat 150",
    discount_scope: "INVOICE",
    discount_type: "FLAT",
    discount_value: 150,
    min_invoice_amount: 2000,
    max_discount_amount: null,
    valid_from: "2026-01-01 00:00:00",
    valid_to: "2027-01-01 00:00:00",
    is_active: false,
  },
];

const products = [
  {
    sku: "DEMO-USB-C-20W",
    barcode: "8900000001001",
    name: "DemoVolt USB-C 20W Charger",
    description: "Fast wall charger for phones and tablets",
    category: "Demo Mobile Accessories",
    brand: "DemoVolt",
    unit: "PIECE",
    cost_price: 420,
    mrp: 999,
    selling_price: 799,
    tax_rate: 18,
    reorder_level: 20,
    is_serialized: false,
    is_batched: false,
  },
  {
    sku: "DEMO-WIRELESS-MOUSE",
    barcode: "8900000001002",
    name: "DemoVolt Wireless Mouse",
    description: "Compact 2.4GHz wireless mouse",
    category: "Demo Mobile Accessories",
    brand: "DemoVolt",
    unit: "PIECE",
    cost_price: 350,
    mrp: 899,
    selling_price: 699,
    tax_rate: 18,
    reorder_level: 15,
    is_serialized: true,
    is_batched: false,
  },
  {
    sku: "DEMO-TEA-500G",
    barcode: "8900000001003",
    name: "DemoFresh Assam Tea 500g",
    description: "Loose leaf black tea pack",
    category: "Demo Beverages",
    brand: "DemoFresh",
    unit: "PACKET",
    cost_price: 180,
    mrp: 320,
    selling_price: 285,
    tax_rate: 5,
    reorder_level: 25,
    is_serialized: false,
    is_batched: true,
  },
  {
    sku: "DEMO-COFFEE-200G",
    barcode: "8900000001004",
    name: "DemoFresh Filter Coffee 200g",
    description: "South Indian filter coffee blend",
    category: "Demo Beverages",
    brand: "DemoFresh",
    unit: "PACKET",
    cost_price: 120,
    mrp: 240,
    selling_price: 210,
    tax_rate: 5,
    reorder_level: 30,
    is_serialized: false,
    is_batched: true,
  },
  {
    sku: "DEMO-RICE-5KG",
    barcode: "8900000001005",
    name: "DemoFresh Sona Masoori Rice 5kg",
    description: "Everyday raw rice pack",
    category: "Demo Staples",
    brand: "DemoFresh",
    unit: "KG",
    cost_price: 280,
    mrp: 450,
    selling_price: 399,
    tax_rate: 5,
    reorder_level: 18,
    is_serialized: false,
    is_batched: true,
  },
  {
    sku: "DEMO-SNEAKER-BLK-8",
    barcode: "8900000001006",
    name: "DemoWear Street Sneaker Black UK 8",
    description: "Casual lace-up sneaker",
    category: "Demo Footwear",
    brand: "DemoWear",
    unit: "PAIR",
    cost_price: 900,
    mrp: 1999,
    selling_price: 1599,
    tax_rate: 12,
    reorder_level: 8,
    is_serialized: false,
    is_batched: false,
  },
];

const batches = [
  ["DEMO-TEA-500G", "TEA-JAN26", "8900000003001", "2026-01-10", "2027-01-09"],
  ["DEMO-TEA-500G", "TEA-MAR26", "8900000003002", "2026-03-05", "2027-03-04"],
  ["DEMO-COFFEE-200G", "COF-FEB26", "8900000003003", "2026-02-01", "2026-11-30"],
  ["DEMO-RICE-5KG", "RICE-APR26", "8900000003004", "2026-04-12", "2027-04-11"],
];

const inventoryRows = [
  ["DEMO-USB-C-20W", "DEMO-MAIN", null, 80, 5],
  ["DEMO-USB-C-20W", "DEMO-BACK", null, 120, 0],
  ["DEMO-WIRELESS-MOUSE", "DEMO-MAIN", null, 35, 2],
  ["DEMO-WIRELESS-MOUSE", "DEMO-EAST", null, 20, 0],
  ["DEMO-TEA-500G", "DEMO-MAIN", "TEA-JAN26", 60, 8],
  ["DEMO-TEA-500G", "DEMO-BACK", "TEA-MAR26", 90, 0],
  ["DEMO-COFFEE-200G", "DEMO-MAIN", "COF-FEB26", 55, 4],
  ["DEMO-RICE-5KG", "DEMO-MAIN", "RICE-APR26", 40, 3],
  ["DEMO-SNEAKER-BLK-8", "DEMO-MAIN", null, 18, 1],
];

const serials = [
  ["DEMO-WIRELESS-MOUSE", "DEMO-MAIN", "DM-MOUSE-0001", "8900000004001", "AVAILABLE"],
  ["DEMO-WIRELESS-MOUSE", "DEMO-MAIN", "DM-MOUSE-0002", "8900000004002", "RESERVED"],
  ["DEMO-WIRELESS-MOUSE", "DEMO-EAST", "DM-MOUSE-0003", "8900000004003", "AVAILABLE"],
  ["DEMO-WIRELESS-MOUSE", "DEMO-EAST", "DM-MOUSE-0004", "8900000004004", "DAMAGED"],
];

const purchaseOrders = [
  {
    order_number: "DEMO-PO-1001",
    supplier: "Demo Apex Distributors",
    order_date: "2026-05-20 10:30:00",
    expected_date: "2026-05-27",
    status: "RECEIVED",
    items: [
      ["DEMO-USB-C-20W", 100, 100, 420],
      ["DEMO-WIRELESS-MOUSE", 40, 35, 350],
    ],
  },
  {
    order_number: "DEMO-PO-1002",
    supplier: "Demo Freshline Traders",
    order_date: "2026-05-25 11:15:00",
    expected_date: "2026-06-05",
    status: "PARTIALLY_RECEIVED",
    items: [
      ["DEMO-TEA-500G", 100, 60, 180],
      ["DEMO-COFFEE-200G", 80, 55, 120],
      ["DEMO-RICE-5KG", 50, 40, 280],
    ],
  },
  {
    order_number: "DEMO-PO-1003",
    supplier: "Demo NorthStar Supplies",
    order_date: "2026-06-01 09:45:00",
    expected_date: "2026-06-12",
    status: "ORDERED",
    items: [["DEMO-SNEAKER-BLK-8", 25, 0, 900]],
  },
];

const salesOrders = [
  {
    order_number: "DEMO-SO-2001",
    customer: "priya.nair.demo@billzbot.local",
    order_date: "2026-06-01 13:20:00",
    status: "CONFIRMED",
    items: [
      ["DEMO-USB-C-20W", 2, 0, 799, 0, 287.64],
      ["DEMO-TEA-500G", 4, 0, 285, 0, 57],
    ],
  },
  {
    order_number: "DEMO-SO-2002",
    customer: "arjun.kapoor.demo@billzbot.local",
    order_date: "2026-06-02 16:10:00",
    status: "PARTIALLY_SHIPPED",
    items: [
      ["DEMO-WIRELESS-MOUSE", 2, 1, 699, 0, 251.64],
      ["DEMO-RICE-5KG", 3, 0, 399, 0, 59.85],
    ],
  },
  {
    order_number: "DEMO-SO-2003",
    customer: "meera.iyer.demo@billzbot.local",
    order_date: "2026-06-03 12:05:00",
    status: "DELIVERED",
    items: [["DEMO-SNEAKER-BLK-8", 1, 1, 1599, 100, 179.88]],
  },
];

const reservations = [
  ["DEMO-SO-2001", "DEMO-USB-C-20W", "DEMO-MAIN", null, null, 2, "ACTIVE"],
  ["DEMO-SO-2001", "DEMO-TEA-500G", "DEMO-MAIN", "TEA-JAN26", null, 4, "ACTIVE"],
  ["DEMO-SO-2002", "DEMO-WIRELESS-MOUSE", "DEMO-MAIN", null, "DM-MOUSE-0002", 1, "CONSUMED"],
  ["DEMO-SO-2002", "DEMO-RICE-5KG", "DEMO-MAIN", "RICE-APR26", null, 3, "ACTIVE"],
  ["DEMO-SO-2003", "DEMO-SNEAKER-BLK-8", "DEMO-MAIN", null, null, 1, "CONSUMED"],
];

const invoices = [
  {
    invoice_number: "DEMO-INV-3001",
    sales_order: "DEMO-SO-2003",
    customer: "meera.iyer.demo@billzbot.local",
    invoice_date: "2026-06-03 12:30:00",
    discount: "DEMO-LINE50",
    discount_amount: 100,
    amount_paid: 1678.88,
    payment_status: "PAID",
    hold_notes: "Demo delivered order",
    items: [
      {
        sku: "DEMO-SNEAKER-BLK-8",
        warehouse: "DEMO-MAIN",
        batch: null,
        serial: null,
        quantity: 1,
        mrp: 1999,
        unit_price: 1599,
        discount_type: "FLAT",
        discount_value: 100,
        calculated_discount_amount: 100,
        taxable_amount: 1499,
        tax_rate: 12,
        tax_amount: 179.88,
        line_total: 1678.88,
      },
    ],
    payments: [["UPI", 1678.88, "DEMO-UPI-3001", "2026-06-03 12:32:00"]],
  },
  {
    invoice_number: "DEMO-INV-3002",
    sales_order: "DEMO-SO-2002",
    customer: "arjun.kapoor.demo@billzbot.local",
    invoice_date: "2026-06-04 10:45:00",
    discount: null,
    discount_amount: 0,
    amount_paid: 500,
    payment_status: "PARTIAL",
    hold_notes: "Demo partial payment",
    items: [
      {
        sku: "DEMO-WIRELESS-MOUSE",
        warehouse: "DEMO-MAIN",
        batch: null,
        serial: "DM-MOUSE-0002",
        quantity: 1,
        mrp: 899,
        unit_price: 699,
        discount_type: "NONE",
        discount_value: 0,
        calculated_discount_amount: 0,
        taxable_amount: 699,
        tax_rate: 18,
        tax_amount: 125.82,
        line_total: 824.82,
      },
    ],
    payments: [["CREDIT_CARD", 500, "DEMO-CC-3002", "2026-06-04 10:50:00"]],
  },
  {
    invoice_number: "DEMO-POS-3003",
    sales_order: null,
    customer: "walkin.demo@billzbot.local",
    invoice_date: "2026-06-05 18:20:00",
    discount: "DEMO-FEST10",
    discount_amount: 79.9,
    amount_paid: 0,
    payment_status: "HELD",
    hold_notes: "POS hold",
    items: [
      {
        sku: "DEMO-USB-C-20W",
        warehouse: "DEMO-MAIN",
        batch: null,
        serial: null,
        quantity: 1,
        mrp: 999,
        unit_price: 799,
        discount_type: "PERCENTAGE",
        discount_value: 10,
        calculated_discount_amount: 79.9,
        taxable_amount: 719.1,
        tax_rate: 18,
        tax_amount: 129.44,
        line_total: 848.54,
      },
    ],
    payments: [],
  },
];

const inventoryTransactions = [
  ["DEMO-USB-C-20W", "DEMO-MAIN", null, null, "PO_RECEIPT", 80, 0, 80, "PURCHASE_ORDER", "DEMO-PO-1001", "DEMO-TX-0001", "Initial demo PO receipt"],
  ["DEMO-WIRELESS-MOUSE", "DEMO-MAIN", null, "DM-MOUSE-0002", "SO_SHIPMENT", -1, 36, 35, "INVOICE", "DEMO-INV-3002", "DEMO-TX-0002", "Demo invoice shipment"],
  ["DEMO-TEA-500G", "DEMO-MAIN", "TEA-JAN26", null, "SO_RESERVE", -4, 60, 56, "SALES_ORDER", "DEMO-SO-2001", "DEMO-TX-0003", "Reserved for demo sales order"],
  ["DEMO-SNEAKER-BLK-8", "DEMO-MAIN", null, null, "ADJUSTMENT", 2, 16, 18, "MANUAL", null, "DEMO-TX-0004", "Demo cycle count adjustment"],
  ["DEMO-RICE-5KG", "DEMO-MAIN", "RICE-APR26", null, "SO_RESERVE", -3, 40, 37, "SALES_ORDER", "DEMO-SO-2002", "DEMO-TX-0005", "Reserved for demo partial shipment"],
];

function withTimestamps(rows, now) {
  return rows.map((row) => ({ ...row, created_at: now, updated_at: now }));
}

function money(value) {
  return Number(value).toFixed(2);
}

async function getId(queryInterface, table, column, value) {
  if (value === null || value === undefined) return null;
  const [rows] = await queryInterface.sequelize.query(
    `SELECT id FROM ${table} WHERE ${column} = :value LIMIT 1`,
    { replacements: { value } },
  );
  return rows[0]?.id || null;
}

async function insertSettings(queryInterface, now) {
  await queryInterface.sequelize.query(
    `
    INSERT IGNORE INTO settings (
      \`key\`,
      business_details,
      bill_format,
      bill_number,
      invoice_format,
      invoice_number,
      payment,
      footer,
      created_at,
      updated_at
    ) VALUES (
      'app',
      :businessDetails,
      :billFormat,
      :billNumber,
      :invoiceFormat,
      :invoiceNumber,
      :payment,
      :footer,
      :now,
      :now
    )
    `,
    {
      replacements: {
        now,
        businessDetails: JSON.stringify({
          shopName: "BillzBot Demo Mart",
          branchName: "MG Road",
          address: "12 Demo Street, Bengaluru, Karnataka",
          phoneNumber: "+91-80-4000-1234",
          taxNumber: "29DEMO1234F1Z5",
          logo: "",
        }),
        billFormat: JSON.stringify({
          receiptSize: "80MM",
          defaultPaper: "THERMAL",
          showLogo: true,
          showCashierName: true,
          showCustomerName: true,
          showCustomerPhone: true,
          showSku: true,
          showBarcode: true,
          showHsnCode: true,
          showTaxBreakup: true,
          showDiscount: true,
        }),
        billNumber: JSON.stringify({
          prefix: "BILL",
          startingNumber: 3000,
          resetNumbering: "YEARLY",
        }),
        invoiceFormat: JSON.stringify({
          showLogo: true,
          showCustomerName: true,
          showCustomerPhone: true,
          showSku: true,
          showHsnCode: true,
          showTaxBreakup: true,
          showDiscount: true,
          showPaymentMethod: true,
          showPaidAmount: true,
          showBalanceAmount: true,
        }),
        invoiceNumber: JSON.stringify({
          prefix: "INV",
          startingNumber: 3000,
          resetNumbering: "YEARLY",
        }),
        payment: JSON.stringify({
          showPaymentMethod: true,
          showPaidAmount: true,
          showBalanceAmount: true,
          allowSplitPayment: true,
        }),
        footer: JSON.stringify({
          thankYouMessage: "Thank you for shopping with BillzBot Demo Mart.",
          returnPolicy: "Demo returns accepted within 7 days with receipt.",
          termsText: "Demo data for local development only.",
          qrCode: "",
        }),
      },
    },
  );
}

async function insertDemoUser(queryInterface, now) {
  const passwordHash = await bcrypt.hash(demoPassword, 10);

  await queryInterface.bulkInsert(
    "roles",
    [
      {
        name: demoRoleName,
        description: "Demo cashier with POS and invoice access",
        created_at: now,
        updated_at: now,
      },
    ],
    { ignoreDuplicates: true },
  );

  await queryInterface.bulkInsert(
    "users",
    [
      {
        name: "Demo Cashier",
        email: demoUserEmail,
        password_hash: passwordHash,
        status: "active",
        created_at: now,
        updated_at: now,
      },
    ],
    { ignoreDuplicates: true },
  );

  await queryInterface.sequelize.query(
    `
    INSERT IGNORE INTO user_roles (user_id, role_id, created_at, updated_at)
    SELECT users.id, roles.id, :now, :now
    FROM users
    JOIN roles ON roles.name = :roleName
    WHERE users.email = :email
    `,
    {
      replacements: {
        now,
        roleName: demoRoleName,
        email: demoUserEmail,
      },
    },
  );

  await queryInterface.sequelize.query(
    `
    INSERT IGNORE INTO role_permissions (role_id, permission_id, created_at, updated_at)
    SELECT roles.id, permissions.id, :now, :now
    FROM roles
    JOIN permissions ON permissions.name IN (:permissionNames)
    WHERE roles.name = :roleName
    `,
    {
      replacements: {
        now,
        roleName: demoRoleName,
        permissionNames: demoPermissionNames,
      },
    },
  );
}

async function removeDemoData(queryInterface) {
  await queryInterface.bulkDelete("audit_logs", {
    action: ["demo.seed", "demo.import-preview"],
  });
  await queryInterface.bulkDelete("inventory_transactions", {
    idempotency_key: inventoryTransactions.map((entry) => entry[10]),
  });
  await queryInterface.bulkDelete("invoice_payments", {
    transaction_reference: invoices.flatMap((invoice) => invoice.payments.map((payment) => payment[2])),
  });
  await queryInterface.sequelize.query(
    "DELETE invoice_items FROM invoice_items JOIN invoices ON invoices.id = invoice_items.invoice_id WHERE invoices.invoice_number IN (:invoiceNumbers)",
    { replacements: { invoiceNumbers: invoices.map((invoice) => invoice.invoice_number) } },
  );
  await queryInterface.bulkDelete("invoices", {
    invoice_number: invoices.map((invoice) => invoice.invoice_number),
  });
  await queryInterface.sequelize.query(
    "DELETE stock_reservations FROM stock_reservations JOIN sales_order_items ON sales_order_items.id = stock_reservations.sales_order_item_id JOIN sales_orders ON sales_orders.id = sales_order_items.sales_order_id WHERE sales_orders.order_number IN (:orderNumbers)",
    { replacements: { orderNumbers: salesOrders.map((order) => order.order_number) } },
  );
  await queryInterface.sequelize.query(
    "DELETE sales_order_items FROM sales_order_items JOIN sales_orders ON sales_orders.id = sales_order_items.sales_order_id WHERE sales_orders.order_number IN (:orderNumbers)",
    { replacements: { orderNumbers: salesOrders.map((order) => order.order_number) } },
  );
  await queryInterface.bulkDelete("sales_orders", {
    order_number: salesOrders.map((order) => order.order_number),
  });
  await queryInterface.sequelize.query(
    "DELETE purchase_order_items FROM purchase_order_items JOIN purchase_orders ON purchase_orders.id = purchase_order_items.purchase_order_id WHERE purchase_orders.order_number IN (:orderNumbers)",
    { replacements: { orderNumbers: purchaseOrders.map((order) => order.order_number) } },
  );
  await queryInterface.bulkDelete("purchase_orders", {
    order_number: purchaseOrders.map((order) => order.order_number),
  });
  await queryInterface.bulkDelete("serialized_items", {
    serial_number: serials.map((entry) => entry[2]),
  });
  await queryInterface.sequelize.query(
    "DELETE inventory FROM inventory JOIN products ON products.id = inventory.product_id WHERE products.sku IN (:skus)",
    { replacements: { skus: products.map((product) => product.sku) } },
  );
  await queryInterface.bulkDelete("product_batches", {
    batch_number: batches.map((entry) => entry[1]),
  });
  await queryInterface.bulkDelete("products", {
    sku: products.map((product) => product.sku),
  });
  await queryInterface.bulkDelete("discounts", {
    code: discounts.map((discount) => discount.code),
  });
  await queryInterface.bulkDelete("units", {
    code: extraUnits.map(([code]) => code),
  });
  await queryInterface.bulkDelete("brands", {
    name: brands.map(([name]) => name),
  });
  await queryInterface.bulkDelete("warehouses", {
    code: warehouses.map(([code]) => code),
  });
  await queryInterface.bulkDelete("categories", {
    name: childCategories.map(([, name]) => name),
  });
  await queryInterface.bulkDelete("categories", {
    name: parentCategories.map(([name]) => name),
  });
  await queryInterface.bulkDelete("customers", {
    email: customers.map((customer) => customer.email),
  });
  await queryInterface.bulkDelete("suppliers", {
    email: suppliers.map((supplier) => supplier.email),
  });
  await queryInterface.sequelize.query(
    `
    DELETE role_permissions FROM role_permissions
    JOIN roles ON roles.id = role_permissions.role_id
    WHERE roles.name = :roleName
    `,
    { replacements: { roleName: demoRoleName } },
  );
  await queryInterface.sequelize.query(
    `
    DELETE user_roles FROM user_roles
    JOIN users ON users.id = user_roles.user_id
    WHERE users.email = :email
    `,
    { replacements: { email: demoUserEmail } },
  );
  await queryInterface.bulkDelete("users", { email: demoUserEmail });
  await queryInterface.bulkDelete("roles", { name: demoRoleName });
  await queryInterface.sequelize.query(
    `
    DELETE FROM settings
    WHERE \`key\` = 'app'
      AND JSON_UNQUOTE(JSON_EXTRACT(business_details, '$.shopName')) = 'BillzBot Demo Mart'
    `,
  );
}

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await removeDemoData(queryInterface);
    await insertSettings(queryInterface, now);
    await insertDemoUser(queryInterface, now);

    await queryInterface.bulkInsert("suppliers", withTimestamps(suppliers, now), {
      ignoreDuplicates: true,
    });
    await queryInterface.bulkInsert("customers", withTimestamps(customers, now), {
      ignoreDuplicates: true,
    });
    await queryInterface.bulkInsert(
      "categories",
      withTimestamps(
        parentCategories.map(([name, description]) => ({
          parent_id: null,
          name,
          description,
          is_active: true,
        })),
        now,
      ),
      { ignoreDuplicates: true },
    );

    for (const [parentName, name, description] of childCategories) {
      const parentId = await getId(queryInterface, "categories", "name", parentName);
      await queryInterface.bulkInsert(
        "categories",
        withTimestamps(
          [
            {
              parent_id: parentId,
              name,
              description,
              is_active: true,
            },
          ],
          now,
        ),
        { ignoreDuplicates: true },
      );
    }

    await queryInterface.bulkInsert(
      "warehouses",
      withTimestamps(
        warehouses.map(([code, name, location]) => ({
          code,
          name,
          location,
          is_active: true,
        })),
        now,
      ),
      { ignoreDuplicates: true },
    );
    await queryInterface.bulkInsert(
      "brands",
      withTimestamps(
        brands.map(([name, description]) => ({
          name,
          description,
          is_active: true,
        })),
        now,
      ),
      { ignoreDuplicates: true },
    );
    await queryInterface.bulkInsert(
      "units",
      withTimestamps(
        extraUnits.map(([code, name, description]) => ({
          code,
          name,
          description,
          is_active: true,
        })),
        now,
      ),
      { ignoreDuplicates: true },
    );
    await queryInterface.bulkInsert("discounts", withTimestamps(discounts, now), {
      ignoreDuplicates: true,
    });

    for (const product of products) {
      await queryInterface.bulkInsert(
        "products",
        withTimestamps(
          [
            {
              category_id: await getId(queryInterface, "categories", "name", product.category),
              brand_id: await getId(queryInterface, "brands", "name", product.brand),
              unit_id: await getId(queryInterface, "units", "code", product.unit),
              sku: product.sku,
              barcode: product.barcode,
              name: product.name,
              description: product.description,
              cost_price: money(product.cost_price),
              mrp: money(product.mrp),
              selling_price: money(product.selling_price),
              tax_rate: money(product.tax_rate),
              reorder_level: product.reorder_level,
              is_serialized: product.is_serialized,
              is_batched: product.is_batched,
              is_active: true,
            },
          ],
          now,
        ),
        { ignoreDuplicates: true },
      );
    }

    for (const [sku, batchNumber, batchBarcode, manufactureDate, expiryDate] of batches) {
      await queryInterface.bulkInsert(
        "product_batches",
        withTimestamps(
          [
            {
              product_id: await getId(queryInterface, "products", "sku", sku),
              batch_number: batchNumber,
              batch_barcode: batchBarcode,
              manufacture_date: manufactureDate,
              expiry_date: expiryDate,
            },
          ],
          now,
        ),
        { ignoreDuplicates: true },
      );
    }

    for (const [sku, warehouseCode, batchNumber, quantityOnHand, reservedQuantity] of inventoryRows) {
      const batchId = await getId(queryInterface, "product_batches", "batch_number", batchNumber);
      await queryInterface.bulkInsert(
        "inventory",
        [
          {
            product_id: await getId(queryInterface, "products", "sku", sku),
            warehouse_id: await getId(queryInterface, "warehouses", "code", warehouseCode),
            batch_id: batchId,
            batch_key: batchId || 0,
            quantity_on_hand: quantityOnHand,
            reserved_quantity: reservedQuantity,
            updated_at: now,
          },
        ],
        { ignoreDuplicates: true },
      );
    }

    for (const [sku, warehouseCode, serialNumber, serialBarcode, status] of serials) {
      await queryInterface.bulkInsert(
        "serialized_items",
        withTimestamps(
          [
            {
              product_id: await getId(queryInterface, "products", "sku", sku),
              warehouse_id: await getId(queryInterface, "warehouses", "code", warehouseCode),
              batch_id: null,
              serial_number: serialNumber,
              serial_barcode: serialBarcode,
              status,
            },
          ],
          now,
        ),
        { ignoreDuplicates: true },
      );
    }

    for (const po of purchaseOrders) {
      const totalAmount = po.items.reduce((sum, [, quantityOrdered, , unitCost]) => sum + quantityOrdered * unitCost, 0);
      await queryInterface.bulkInsert(
        "purchase_orders",
        withTimestamps(
          [
            {
              supplier_id: await getId(queryInterface, "suppliers", "company_name", po.supplier),
              order_number: po.order_number,
              order_date: po.order_date,
              expected_date: po.expected_date,
              status: po.status,
              total_amount: money(totalAmount),
            },
          ],
          now,
        ),
        { ignoreDuplicates: true },
      );

      const purchaseOrderId = await getId(queryInterface, "purchase_orders", "order_number", po.order_number);
      for (const [sku, quantityOrdered, quantityReceived, unitCost] of po.items) {
        await queryInterface.bulkInsert(
          "purchase_order_items",
          [
            {
              purchase_order_id: purchaseOrderId,
              product_id: await getId(queryInterface, "products", "sku", sku),
              quantity_ordered: quantityOrdered,
              quantity_received: quantityReceived,
              unit_cost: money(unitCost),
              line_total: money(quantityOrdered * unitCost),
            },
          ],
          { ignoreDuplicates: true },
        );
      }
    }

    for (const so of salesOrders) {
      const subTotal = so.items.reduce((sum, [, quantity, , unitPrice]) => sum + quantity * unitPrice, 0);
      const discountAmount = so.items.reduce((sum, [, , , , discount]) => sum + discount, 0);
      const taxAmount = so.items.reduce((sum, [, , , , , tax]) => sum + tax, 0);
      await queryInterface.bulkInsert(
        "sales_orders",
        withTimestamps(
          [
            {
              customer_id: await getId(queryInterface, "customers", "email", so.customer),
              order_number: so.order_number,
              order_date: so.order_date,
              status: so.status,
              sub_total: money(subTotal),
              discount_amount: money(discountAmount),
              tax_amount: money(taxAmount),
              grand_total: money(subTotal - discountAmount + taxAmount),
            },
          ],
          now,
        ),
        { ignoreDuplicates: true },
      );

      const salesOrderId = await getId(queryInterface, "sales_orders", "order_number", so.order_number);
      for (const [sku, quantityOrdered, quantityShipped, unitPrice, discountAmountItem, taxAmountItem] of so.items) {
        await queryInterface.bulkInsert(
          "sales_order_items",
          [
            {
              sales_order_id: salesOrderId,
              product_id: await getId(queryInterface, "products", "sku", sku),
              quantity_ordered: quantityOrdered,
              quantity_shipped: quantityShipped,
              unit_price: money(unitPrice),
              discount_amount: money(discountAmountItem),
              tax_amount: money(taxAmountItem),
              line_total: money(quantityOrdered * unitPrice - discountAmountItem + taxAmountItem),
            },
          ],
          { ignoreDuplicates: true },
        );
      }
    }

    for (const [orderNumber, sku, warehouseCode, batchNumber, serialNumber, quantityReserved, status] of reservations) {
      const salesOrderId = await getId(queryInterface, "sales_orders", "order_number", orderNumber);
      const productId = await getId(queryInterface, "products", "sku", sku);
      const [items] = await queryInterface.sequelize.query(
        "SELECT id FROM sales_order_items WHERE sales_order_id = :salesOrderId AND product_id = :productId LIMIT 1",
        { replacements: { salesOrderId, productId } },
      );
      await queryInterface.bulkInsert(
        "stock_reservations",
        withTimestamps(
          [
            {
              sales_order_item_id: items[0].id,
              product_id: productId,
              warehouse_id: await getId(queryInterface, "warehouses", "code", warehouseCode),
              batch_id: await getId(queryInterface, "product_batches", "batch_number", batchNumber),
              serial_id: await getId(queryInterface, "serialized_items", "serial_number", serialNumber),
              quantity_reserved: quantityReserved,
              status,
            },
          ],
          now,
        ),
        { ignoreDuplicates: true },
      );
    }

    for (const invoice of invoices) {
      const subTotal = invoice.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
      const taxAmount = invoice.items.reduce((sum, item) => sum + item.tax_amount, 0);
      const grandTotal = invoice.items.reduce((sum, item) => sum + item.line_total, 0);
      await queryInterface.bulkInsert(
        "invoices",
        withTimestamps(
          [
            {
              invoice_number: invoice.invoice_number,
              sales_order_id: await getId(queryInterface, "sales_orders", "order_number", invoice.sales_order),
              customer_id: await getId(queryInterface, "customers", "email", invoice.customer),
              invoice_date: invoice.invoice_date,
              sub_total: money(subTotal),
              discount_id: await getId(queryInterface, "discounts", "code", invoice.discount),
              discount_amount: money(invoice.discount_amount),
              tax_amount: money(taxAmount),
              round_off: money(0),
              grand_total: money(grandTotal),
              amount_paid: money(invoice.amount_paid),
              payment_status: invoice.payment_status,
              hold_notes: invoice.hold_notes,
            },
          ],
          now,
        ),
        { ignoreDuplicates: true },
      );

      const invoiceId = await getId(queryInterface, "invoices", "invoice_number", invoice.invoice_number);
      for (const item of invoice.items) {
        await queryInterface.bulkInsert(
          "invoice_items",
          [
            {
              invoice_id: invoiceId,
              product_id: await getId(queryInterface, "products", "sku", item.sku),
              warehouse_id: await getId(queryInterface, "warehouses", "code", item.warehouse),
              batch_id: await getId(queryInterface, "product_batches", "batch_number", item.batch),
              serial_id: await getId(queryInterface, "serialized_items", "serial_number", item.serial),
              quantity: item.quantity,
              mrp: money(item.mrp),
              unit_price: money(item.unit_price),
              discount_type: item.discount_type,
              discount_value: money(item.discount_value),
              calculated_discount_amount: money(item.calculated_discount_amount),
              taxable_amount: money(item.taxable_amount),
              tax_rate: money(item.tax_rate),
              tax_amount: money(item.tax_amount),
              line_total: money(item.line_total),
            },
          ],
          { ignoreDuplicates: true },
        );
      }

      for (const [paymentMethod, amountPaid, transactionReference, paymentDate] of invoice.payments) {
        await queryInterface.bulkInsert(
          "invoice_payments",
          [
            {
              invoice_id: invoiceId,
              payment_method: paymentMethod,
              amount_paid: money(amountPaid),
              transaction_reference: transactionReference,
              payment_date: paymentDate,
              created_at: now,
            },
          ],
          { ignoreDuplicates: true },
        );
      }
    }

    for (const [sku, warehouseCode, batchNumber, serialNumber, transactionType, quantityDelta, quantityBefore, quantityAfter, sourceType, sourceKey, idempotencyKey, notes] of inventoryTransactions) {
      const sourceId =
        sourceType === "PURCHASE_ORDER"
          ? await getId(queryInterface, "purchase_orders", "order_number", sourceKey)
          : sourceType === "SALES_ORDER"
            ? await getId(queryInterface, "sales_orders", "order_number", sourceKey)
            : sourceType === "INVOICE"
              ? await getId(queryInterface, "invoices", "invoice_number", sourceKey)
              : null;
      await queryInterface.bulkInsert(
        "inventory_transactions",
        [
          {
            product_id: await getId(queryInterface, "products", "sku", sku),
            warehouse_id: await getId(queryInterface, "warehouses", "code", warehouseCode),
            batch_id: await getId(queryInterface, "product_batches", "batch_number", batchNumber),
            serial_id: await getId(queryInterface, "serialized_items", "serial_number", serialNumber),
            transaction_type: transactionType,
            quantity_delta: quantityDelta,
            quantity_before: quantityBefore,
            quantity_after: quantityAfter,
            source_type: sourceType,
            source_id: sourceId,
            idempotency_key: idempotencyKey,
            notes,
            created_at: now,
          },
        ],
        { ignoreDuplicates: true },
      );
    }

    await queryInterface.bulkInsert(
      "audit_logs",
      [
        {
          user_id: await getId(queryInterface, "users", "email", demoUserEmail),
          action: "demo.seed",
          method: "POST",
          path: "/api/settings/database/seed",
          status_code: 201,
          ip_address: "127.0.0.1",
          user_agent: "BillzBot Demo Seeder",
          metadata: JSON.stringify({ records: "demo-business-data" }),
          created_at: now,
        },
        {
          user_id: null,
          action: "demo.import-preview",
          method: "GET",
          path: "/api/reports",
          status_code: 200,
          ip_address: "127.0.0.1",
          user_agent: "BillzBot Demo Seeder",
          metadata: JSON.stringify({ module: "reports" }),
          created_at: now,
        },
      ],
      { ignoreDuplicates: true },
    );
  },

  async down(queryInterface) {
    await removeDemoData(queryInterface);
  },
};
