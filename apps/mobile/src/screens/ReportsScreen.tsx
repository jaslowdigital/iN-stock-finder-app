import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { apiClient, StockReport } from '../services/api';

export default function ReportsScreen() {
  // Get recent stock reports
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['/api/reports'],
    queryFn: () => apiClient.getRecentReports(20),
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getReportStatusColor = (reportType: string) => {
    switch (reportType) {
      case 'in_stock':
        return '#059669'; // green
      case 'out_of_stock':
        return '#dc2626'; // red
      case 'limited_stock':
        return '#d97706'; // orange
      default:
        return '#6b7280'; // gray
    }
  };

  const getReportStatusText = (reportType: string) => {
    switch (reportType) {
      case 'in_stock':
        return 'In Stock';
      case 'out_of_stock':
        return 'Out of Stock';
      case 'limited_stock':
        return 'Limited Stock';
      default:
        return reportType;
    }
  };

  const renderReport = ({ item }: { item: StockReport }) => (
    <View style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <Text style={styles.productName}>{item.product.name}</Text>
        <Text 
          style={[
            styles.reportStatus,
            { color: getReportStatusColor(item.reportType) }
          ]}
        >
          {getReportStatusText(item.reportType)}
        </Text>
      </View>
      
      <Text style={styles.storeName}>{item.store.name}</Text>
      <Text style={styles.storeLocation}>
        {item.store.city}, {item.store.state}
      </Text>
      
      <View style={styles.reportFooter}>
        <Text style={styles.reportDate}>
          {formatDate(item.reportDate)}
        </Text>
        <View style={styles.upvoteContainer}>
          <TouchableOpacity style={styles.upvoteButton}>
            <Text style={styles.upvoteText}>👍 {item.upvotes}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Stock Reports</Text>
      <Text style={styles.subtitle}>
        Recent community updates on product availability
      </Text>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading reports...</Text>
        </View>
      ) : reports.length > 0 ? (
        <FlatList
          data={reports}
          renderItem={renderReport}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.reportsList}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            No stock reports available yet
          </Text>
          <Text style={styles.emptyStateSubtext}>
            Be the first to report product availability!
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  reportsList: {
    paddingBottom: 20,
  },
  reportCard: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  reportStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  storeName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 4,
  },
  storeLocation: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 10,
  },
  reportFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reportDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  upvoteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upvoteButton: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  upvoteText: {
    fontSize: 12,
    color: '#374151',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 18,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
});