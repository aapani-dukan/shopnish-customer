import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Linking } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Package, MapPin, Phone, Store, Clock, ChevronLeft, CreditCard, CheckCircle2 } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrderDetailsScreen({ route, navigation }: any) {
  const { orderId } = route.params;

  // Web App waali API use kar rahe hain jo detailed tracking/order data deti hai
  const { data: order, isLoading } = useQuery<any>({
    queryKey: [`/api/orders/${orderId}/tracking`],
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  const getStatusColor = (status: string = "") => {
    const s = status.toLowerCase();
    if (['delivered'].includes(s)) return '#10b981';
    if (['cancelled', 'rejected'].includes(s)) return '#ef4444';
    return '#7c3aed';
  };
  const deliveryFee = Number(order?.deliveryCharge ?? 0);

const platformFee = Number(order?.platformCharge ?? 0);

const couponDiscount = Number(order?.discount ?? 0);

const festiveDiscount = Number(order?.extraDiscount ?? 0);
return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#1e293b" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Order Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusInfo}>
            <Text style={styles.orderIdText}>Order #{order?.masterOrderNumber}</Text>
            <Text style={styles.dateText}>{new Date(order?.createdAt).toLocaleString()}</Text>
          </View>
          <View style={[styles.mainStatusBadge, { backgroundColor: getStatusColor(order?.status) }]}>
            <Text style={styles.mainStatusText}>{order?.status?.toUpperCase()}</Text>
          </View>
        </View>

        {/* Shipment Details Section */}
        <Text style={styles.sectionTitle}>Shipments & Sellers</Text>
        {order?.deliveryBatchesSummary?.map((batch: any, index: number) => (
          <View key={index} style={styles.batchContainer}>
            <View style={styles.batchHeader}>
              <View style={styles.batchIdBox}>
                <Package size={16} color="#7c3aed" />
                <Text style={styles.batchIdText}>Shipment #{batch.batchId}</Text>
              </View>
              <Text style={[styles.batchStatusText, { color: getStatusColor(batch.batchStatus) }]}>
                {batch.batchStatus?.replace(/_/g, ' ')?.toUpperCase()}
              </Text>
            </View>

            {/* Sub-orders map list */}
            {batch.subOrders?.map((so: any) => (
              <View key={so.subOrderId} style={{ borderBottomWidth: so.items?.length ? 1 : 0, borderBottomColor: '#f1f5f9', paddingBottom: 10, marginBottom: 10 }}>
                <View style={[styles.sellerRow, { borderBottomWidth: 0, marginBottom: 5 }]}>
                  <View style={styles.sellerInfo}>
                    <Store size={18} color="#64748b" />
                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.sellerName}>{so.sellerName}</Text>
                      <Text style={styles.subOrderId}>Sub-Order: #{so.subOrderId}</Text>
                    </View>
                  </View>
                  <CheckCircle2 size={18} color="#10b981" />
                </View>

                {/* Suborder Items and Sizes listing */}
                {so.items && so.items.length > 0 && (
                  <View style={{ paddingLeft: 28, marginTop: 5, gap: 6 }}>
                    {so.items.map((item: any, idx: number) => {
                      
                      // वैरिएंट का साइज/यूनिट निकालने का 100% वॉटरप्रूफ तरीका (undefined आना बंद!)
                      const itemSize = item.variantName || 
                        (item.quantityValue ? `${item.quantityValue} ${item.unit || ''}`.trim() : null) ||
                        (item.productUnit ? `1 ${item.productUnit}` : null);
                     const canReturn =
                    item.status === "delivered"; 
              return (
                        <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <View style={{ flex: 1, marginRight: 10 }}>
                            <Text style={{ fontSize: 13, fontWeight: '600', color: '#1e293b' }}>
                              {item.productName || item.name} <Text style={{ color: '#64748b', fontSize: 12 }}>x{item.quantity}</Text>
                            </Text>
                            {itemSize && (
                              <Text style={{ fontSize: 11, color: '#7c3aed', fontWeight: '700', marginTop: 1 }}>
                                Size: {itemSize}
                              </Text>
                            )}
                          </View>
                          {canReturn && (
  <TouchableOpacity
    style={{
      marginTop: 8,
      alignSelf: "flex-start",
      backgroundColor: "#ef4444",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
    }}
    onPress={() =>
      navigation.navigate("ReturnProduct", {
        orderItem: item,
      })
    }
  >
    <Text
      style={{
        color: "#fff",
        fontWeight: "700",
      }}
    >
      Return
    </Text>
  </TouchableOpacity>
)}
{item.status === "return_requested" && (
  <Text style={{ color: "#f59e0b", marginTop: 6 }}>
    Return Requested
  </Text>
)}

{item.status === "return_accepted" && (
  <Text style={{ color: "#2563eb", marginTop: 6 }}>
    Please submit product at shop
  </Text>
)}

{item.status === "picked_up" && (
  <Text style={{ color: "#7c3aed", marginTop: 6 }}>
    Picked Up • Refund Pending
  </Text>
)}

{item.status === "returned" && (
  <Text style={{ color: "#10b981", marginTop: 6 }}>
    Returned ✔
  </Text>
)}
                          <Text style={{ fontSize: 13, fontWeight: '700', color: '#1e293b' }}>₹{item.itemTotal || item.totalPrice}</Text>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            ))}

            {/* Rider Info if assigned */}
            {batch.deliveryBoy && (
              <View style={[styles.riderBox, { marginTop: 12 }]}>
                <View style={styles.riderDetails}>
                  <View style={styles.riderAvatar}>
                    <Text style={styles.avatarText}>
                      {batch.deliveryBoy.name ? batch.deliveryBoy.name[0] : 'R'}
                    </Text>
                  </View>
                  <View style={{ marginLeft: 12 }}>
                    <Text style={styles.riderName}>{batch.deliveryBoy.name}</Text>
                    <Text style={styles.riderSub}>Delivery Partner</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.callSmall} 
                  onPress={() => Linking.openURL(`tel:${batch.deliveryBoy.phone}`)}
                >
                  <Phone size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}  

        {/* Delivery & Payment Info */}
        <Text style={styles.sectionTitle}>Delivery & Payment</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MapPin size={20} color="#94a3b8" />
            <View style={styles.infoTextGroup}>
              <Text style={styles.infoLabel}>Delivery Address</Text>
              <Text style={styles.infoValue}>
                {order?.customerDeliveryAddress?.fullName || order?.deliveryAddressName || 'Customer'}
              </Text>
              <Text style={styles.addressSub}>
                {order?.customerDeliveryAddress?.address || order?.deliveryAddress || 'N/A'}
              </Text>
            </View>
          </View>
          
          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <CreditCard size={20} color="#94a3b8" />
            <View style={styles.infoTextGroup}>
              <Text style={styles.infoLabel}>Payment Method</Text>
              <Text style={styles.infoValue}>{order?.paymentMethod?.toUpperCase() || 'COD'}</Text>
              <Text style={[styles.paymentStatus, { color: order?.paymentStatus === 'paid' ? '#10b981' : '#f59e0b' }]}>
                {order?.paymentStatus?.toUpperCase() || 'PENDING'}
              </Text>
            </View>
          </View>
        </View>

        {/* बिल समरी कार्ड - एकदम क्लीन और सटीक गणित */}
       {/* ==================== 🎯 100% शुद्ध पारदर्शी डिजिटल बिल समरी चक्रव्यूह ==================== */}
        <View style={styles.billCard}>
          <Text style={styles.billTitle}>Bill Summary</Text>
          
          {/* १. शुद्ध माल की कीमत (Subtotal) */}
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total (सामान की कीमत)</Text>
            <Text style={styles.billValue}>₹{Number(order?.subtotal || 0).toFixed(1)}</Text>
          </View>
          

  {/* Delivery */}
  <View style={styles.billRow}>
    <Text style={styles.billLabel}>
      Delivery Fee (🚚 डिलीवरी चार्ज)
    </Text>

    <Text
      style={[
        styles.billValue,
        deliveryFee === 0
          ? { color: '#10b981', fontWeight: '700' }
          : { color: '#0f172a' },
      ]}
    >
      {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(1)}`}
    </Text>
  </View>

  {/* Platform Fee */}
  {platformFee > 0 && (
    <View style={styles.billRow}>
      <Text
        style={[
          styles.billLabel,
          { color: '#4f46e5', fontWeight: '600' },
        ]}
      >
        Platform Handling Fee
      </Text>

      <Text
        style={[
          styles.billValue,
          { color: '#4f46e5', fontWeight: '700' },
        ]}
      >
        ₹{platformFee.toFixed(1)}
      </Text>
    </View>
  )}

  {/* Coupon Discount */}
  {couponDiscount > 0 && (
    <View style={styles.billRow}>
      <Text
        style={[
          styles.billLabel,
          { color: '#dc2626', fontWeight: '600' },
        ]}
      >
        Coupon Discount
      </Text>

      <Text
        style={[
          styles.billValue,
          { color: '#dc2626', fontWeight: '700' },
        ]}
      >
        -₹{couponDiscount.toFixed(1)}
      </Text>
    </View>
  )}

  {/* Festive Discount */}
  {festiveDiscount > 0 && (
    <View style={styles.billRow}>
      <Text
        style={[
          styles.billLabel,
          { color: '#16a34a', fontWeight: '600' },
        ]}
      >
        Festive Discount
      </Text>

      <Text
        style={[
          styles.billValue,
          { color: '#16a34a', fontWeight: '700' },
        ]}
      >
        -₹{festiveDiscount.toFixed(1)}
      </Text>
    </View>
  )}

  <View
    style={{
      height: 1,
      backgroundColor: '#f1f5f9',
      marginVertical: 10,
    }}
  />

  {/* Grand Total */}
  <View style={[styles.billRow, { marginTop: 4 }]}>
    <Text style={styles.totalLabel}>
      Grand Total (कुल देय राशि)
    </Text>

    <Text style={styles.totalValue}>
      ₹{Number(order?.total || 0).toFixed(1)}
    </Text>
  </View>
</View>
     </ScrollView> 
      {/* Sticky Bottom Track Button */}
      {order?.status !== "fulfilled" &&
 order?.status !== "cancelled" && (
   
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.trackFullBtn}
          onPress={() => navigation.navigate('TrackOrder', { orderId: order.masterOrderId })}
        >
          <Text style={styles.trackFullBtnText}>Track Live Order</Text>
        </TouchableOpacity>
      </View>
      )}
    </SafeAreaView>
  );
}
 
   const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: '#fff' },
  backBtn: { padding: 8, backgroundColor: '#f1f5f9', borderRadius: 12 },
  headerTitle: { fontSize: 18, fontWeight: '800', marginLeft: 15, color: '#1e293b' },
  scrollContent: { padding: 20 },
  statusCard: { backgroundColor: '#fff', padding: 20, borderRadius: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  statusInfo: { flex: 1 }, // 🟢 Added this (missing before)
  orderIdText: { fontSize: 16, fontWeight: '900', color: '#1e293b' },
  dateText: { fontSize: 12, color: '#94a3b8', marginTop: 4 },
  mainStatusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, // 🟢 Kept only one
  mainStatusText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  sectionTitle: { fontSize: 14, fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15, marginLeft: 5 },
  batchContainer: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 15 },
  batchHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  batchIdBox: { flexDirection: 'row', alignItems: 'center' },
  batchIdText: { marginLeft: 8, fontWeight: '800', color: '#1e293b' },
  batchStatusText: { fontSize: 12, fontWeight: '700' },
  sellerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sellerInfo: { flexDirection: 'row', alignItems: 'center' },
  sellerName: { fontSize: 14, fontWeight: '700', color: '#475569' },
  subOrderId: { fontSize: 11, color: '#94a3b8' },
  riderBox: { backgroundColor: '#f8fafc', padding: 12, borderRadius: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  riderDetails: { flexDirection: 'row', alignItems: 'center' },
    riderName: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  riderAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#7c3aed', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: 'bold' },
  riderSub: { fontSize: 10, color: '#64748b' },
  callSmall: { backgroundColor: '#10b981', padding: 8, borderRadius: 10 },
  infoCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 20 },
  infoRow: { flexDirection: 'row', paddingVertical: 5 },
  infoTextGroup: { marginLeft: 15, flex: 1 },
  infoLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase' },
  infoValue: { fontSize: 14, fontWeight: '800', color: '#1e293b', marginTop: 2 },
  addressSub: { fontSize: 13, color: '#64748b', marginTop: 4, lineHeight: 18 },
  paymentStatus: { fontSize: 11, fontWeight: '900', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 15 },
  billCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 100 },
  billTitle: { fontSize: 15, fontWeight: '900', color: '#1e293b', marginBottom: 15 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  billLabel: { color: '#64748b', fontSize: 14 },
  billValue: { fontWeight: '700', color: '#1e293b' },
  totalLabel: { fontSize: 16, fontWeight: '900', color: '#1e293b' },
  totalValue: { fontSize: 20, fontWeight: '900', color: '#7c3aed' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  trackFullBtn: { backgroundColor: '#7c3aed', padding: 18, borderRadius: 20, alignItems: 'center', shadowColor: '#7c3aed', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  trackFullBtnText: { color: '#fff', fontSize: 16, fontWeight: '900' }
});