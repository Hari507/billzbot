import { QueryTypes } from "sequelize";
import { sequelize } from "../../db/sequelize.js";

async function isAdminUser(userId) {
  const rows = await sequelize.query(
    `
    SELECT roles.name
    FROM roles
    JOIN user_roles ON user_roles.role_id = roles.id
    WHERE user_roles.user_id = :userId
    `,
    { replacements: { userId }, type: QueryTypes.SELECT },
  );

  return rows.some((role) => String(role.name).toLowerCase() === "admin");
}

export function currentStockReport() {
  return sequelize.query("SELECT * FROM vw_inventory_available ORDER BY product_name, warehouse_name", {
    type: QueryTypes.SELECT,
  });
}

export function lowStockReport() {
  return sequelize.query(
    `
    SELECT p.id, p.sku, p.name, p.reorder_level, COALESCE(SUM(i.available_quantity), 0) AS available_quantity
    FROM products p
    LEFT JOIN inventory i ON i.product_id = p.id
    WHERE p.is_active = 1
    GROUP BY p.id, p.sku, p.name, p.reorder_level
    HAVING available_quantity <= p.reorder_level
    ORDER BY available_quantity ASC
    `,
    { type: QueryTypes.SELECT },
  );
}

export function expiryAlertsReport(days = 30) {
  return sequelize.query(
    `
    SELECT b.id, p.sku, p.name AS product_name, b.batch_number, b.expiry_date, SUM(i.available_quantity) AS available_quantity
    FROM product_batches b
    JOIN products p ON p.id = b.product_id
    LEFT JOIN inventory i ON i.batch_id = b.id
    WHERE b.expiry_date IS NOT NULL
      AND b.expiry_date <= DATE_ADD(CURRENT_DATE, INTERVAL :days DAY)
    GROUP BY b.id, p.sku, p.name, b.batch_number, b.expiry_date
    ORDER BY b.expiry_date ASC
    `,
    { replacements: { days: Number(days) || 30 }, type: QueryTypes.SELECT },
  );
}

export function salesSummaryReport() {
  return sequelize.query(
    `
    SELECT DATE(invoice_date) AS invoice_date, COUNT(*) AS invoice_count, SUM(grand_total) AS sales_total
    FROM invoices
    WHERE payment_status NOT IN ('CANCELLED', 'HELD')
    GROUP BY DATE(invoice_date)
    ORDER BY invoice_date DESC
    `,
    { type: QueryTypes.SELECT },
  );
}

export function paymentSummaryReport() {
  return sequelize.query(
    `
    SELECT payment_method, COUNT(*) AS payment_count, SUM(amount_paid) AS amount_total
    FROM invoice_payments
    GROUP BY payment_method
    ORDER BY amount_total DESC
    `,
    { type: QueryTypes.SELECT },
  );
}

export async function dashboardStatsReport(userId) {
  const isAdmin = await isAdminUser(userId);
  const userFilter = isAdmin ? "" : "AND invoices.billed_by_user_id = :userId";
  const replacements = { userId };

  const [summary] = await sequelize.query(
    `
    SELECT
      COUNT(*) AS total_bills,
      SUM(CASE WHEN payment_status = 'PAID' THEN 1 ELSE 0 END) AS paid_bills,
      SUM(CASE WHEN payment_status IN ('UNPAID', 'PARTIAL') THEN 1 ELSE 0 END) AS pending_bills,
      COALESCE(SUM(CASE WHEN payment_status = 'PAID' THEN grand_total ELSE 0 END), 0) AS total_revenue,
      COALESCE(SUM(CASE WHEN payment_status = 'PAID' AND DATE(invoice_date) = CURRENT_DATE THEN grand_total ELSE 0 END), 0) AS today_revenue,
      COALESCE(SUM(CASE WHEN payment_status = 'PAID' AND YEAR(invoice_date) = YEAR(CURRENT_DATE) AND MONTH(invoice_date) = MONTH(CURRENT_DATE) THEN grand_total ELSE 0 END), 0) AS month_revenue,
      COALESCE(AVG(CASE WHEN payment_status = 'PAID' THEN grand_total END), 0) AS average_bill_value
    FROM invoices
    WHERE payment_status NOT IN ('CANCELLED', 'HELD', 'REFUNDED')
      ${userFilter}
    `,
    { replacements, type: QueryTypes.SELECT },
  );

  const recentBills = await sequelize.query(
    `
    SELECT
      invoices.id,
      invoices.invoice_number AS invoiceNumber,
      invoices.invoice_date AS invoiceDate,
      invoices.payment_status AS paymentStatus,
      invoices.grand_total AS grandTotal,
      users.id AS billedByUserId,
      users.name AS billedByName
    FROM invoices
    LEFT JOIN users ON users.id = invoices.billed_by_user_id
    WHERE invoices.payment_status NOT IN ('CANCELLED', 'HELD', 'REFUNDED')
      ${userFilter}
    ORDER BY invoices.id DESC
    LIMIT 8
    `,
    { replacements, type: QueryTypes.SELECT },
  );

  const byUser = isAdmin
    ? await sequelize.query(
        `
        SELECT
          users.id AS userId,
          COALESCE(users.name, 'Unassigned') AS userName,
          COUNT(invoices.id) AS totalBills,
          SUM(CASE WHEN invoices.payment_status = 'PAID' THEN 1 ELSE 0 END) AS paidBills,
          COALESCE(SUM(CASE WHEN invoices.payment_status = 'PAID' THEN invoices.grand_total ELSE 0 END), 0) AS revenue
        FROM invoices
        LEFT JOIN users ON users.id = invoices.billed_by_user_id
        WHERE invoices.payment_status NOT IN ('CANCELLED', 'HELD', 'REFUNDED')
        GROUP BY users.id, users.name
        ORDER BY revenue DESC, totalBills DESC
        LIMIT 10
        `,
        { type: QueryTypes.SELECT },
      )
    : [];

  return {
    scope: isAdmin ? "admin" : "user",
    summary,
    byUser,
    recentBills,
  };
}
