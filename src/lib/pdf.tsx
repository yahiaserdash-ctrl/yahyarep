import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { Order } from "@/types";

Font.register({
  family: "Cairo",
  src: "https://fonts.gstatic.com/s/cairo/v28/SLXgc1nY6HkvalIhTp2mxdt0UX8.woff2",
});

const styles = StyleSheet.create({
  page: {
    fontFamily: "Cairo",
    backgroundColor: "#ffffff",
    padding: 40,
    fontSize: 11,
    color: "#1a1a1a",
    direction: "rtl",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
    paddingBottom: 20,
    borderBottom: "1px solid #e5e5e5",
  },
  companyName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  invoiceLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#6b7280",
    marginBottom: 4,
  },
  invoiceNumber: {
    fontSize: 18,
    fontWeight: "bold",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  label: {
    color: "#6b7280",
    flex: 1,
  },
  value: {
    flex: 2,
    textAlign: "right",
  },
  table: {
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    padding: "8 10",
    borderRadius: 6,
    marginBottom: 4,
    fontWeight: "bold",
    fontSize: 10,
    color: "#6b7280",
  },
  tableRow: {
    flexDirection: "row",
    padding: "8 10",
    borderBottom: "1px solid #f0f0f0",
  },
  col1: { flex: 3 },
  col2: { flex: 1, textAlign: "center" },
  col3: { flex: 1.5, textAlign: "right" },
  col4: { flex: 1.5, textAlign: "right" },
  totals: {
    marginTop: 16,
    paddingTop: 16,
    borderTop: "1px solid #e5e5e5",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 6,
    gap: 40,
  },
  totalLabel: {
    color: "#6b7280",
    width: 120,
    textAlign: "right",
  },
  totalValue: {
    width: 120,
    textAlign: "right",
    fontWeight: "bold",
  },
  grandTotal: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    color: "#9ca3af",
    fontSize: 10,
    borderTop: "1px solid #e5e5e5",
    paddingTop: 12,
  },
});

interface InvoicePDFProps {
  order: Order;
  companyName?: string;
}

export function InvoicePDF({
  order,
  companyName = "منصة الطلبات",
}: InvoicePDFProps) {
  const discountAmount = Number(order.totalBefore) - Number(order.totalAfter);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.companyName}>{companyName}</Text>
            <Text style={{ color: "#6b7280", marginTop: 4 }}>
              {new Date(order.createdAt).toLocaleDateString("ar-IQ", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.invoiceLabel}>فاتورة</Text>
            <Text style={styles.invoiceNumber}>#{order.id.slice(-8).toUpperCase()}</Text>
          </View>
        </View>

        {/* Customer Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>بيانات العميل</Text>
          <View style={styles.row}>
            <Text style={styles.label}>الاسم</Text>
            <Text style={styles.value}>{order.customer?.name}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>رقم الهاتف</Text>
            <Text style={styles.value}>{order.customer?.phone}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>العنوان</Text>
            <Text style={styles.value}>{order.customer?.address}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>طريقة الدفع</Text>
            <Text style={styles.value}>
              {order.paymentMethod === "CASH" ? "نقداً عند التسليم" : "تحويل بنكي"}
            </Text>
          </View>
        </View>

        {/* Items Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>المنتجات</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.col1}>المنتج</Text>
              <Text style={styles.col2}>الكمية</Text>
              <Text style={styles.col3}>سعر الوحدة</Text>
              <Text style={styles.col4}>الإجمالي</Text>
            </View>
            {order.items.map((item, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={styles.col1}>
                  {item.product?.nameAr ?? "منتج"}
                </Text>
                <Text style={styles.col2}>{item.quantity}</Text>
                <Text style={styles.col3}>
                  {Number(item.customPrice).toLocaleString("ar-IQ")} د.ع
                </Text>
                <Text style={styles.col4}>
                  {(item.quantity * Number(item.customPrice)).toLocaleString("ar-IQ")} د.ع
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Totals */}
        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>المجموع قبل الخصم</Text>
            <Text style={styles.totalValue}>
              {Number(order.totalBefore).toLocaleString("ar-IQ")} د.ع
            </Text>
          </View>
          {discountAmount > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>الخصم</Text>
              <Text style={{ ...styles.totalValue, color: "#ef4444" }}>
                - {discountAmount.toLocaleString("ar-IQ")} د.ع
              </Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text style={{ ...styles.totalLabel, ...styles.grandTotal }}>
              المجموع النهائي
            </Text>
            <Text style={{ ...styles.totalValue, ...styles.grandTotal }}>
              {Number(order.totalAfter).toLocaleString("ar-IQ")} د.ع
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>شكراً لتعاملكم معنا</Text>
        </View>
      </Page>
    </Document>
  );
}
