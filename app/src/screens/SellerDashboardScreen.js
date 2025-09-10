import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useGetSellerStatsQuery } from "../features/seller/sellerApi";
import theme from "../utils/theme";
import typography from "../utils/typography";
import { useFocusEffect } from "@react-navigation/native";

const SellerDashboardScreen = ({ navigation }) => {
  const { user, userId } = useSelector((state) => state.auth);

  const [stats, setStats] = React.useState(null);
  const { data, isLoading, refetch } = useGetSellerStatsQuery(userId);

  useFocusEffect(
    React.useCallback(() => {
      // Refetch data when screen comes into focus
      refetch();

      if (data) {
        console.log(data);
        setStats(data.stats);
      }
    }, [data, refetch])
  );

  const StatCard = ({ title, value, icon, color = theme.colors.primary }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statIcon}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View style={styles.statInfo}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  );

  const ActionButton = ({
    title,
    subtitle,
    icon,
    onPress,
    color = theme.colors.primary,
  }) => (
    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
      <View style={[styles.actionIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={24} color={theme.colors.surface} />
      </View>
      <View style={styles.actionInfo}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={theme.colors.textSecondary}
      />
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerSubtitle}>Welcome back, {user?.name}!</Text>
        </View>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => navigation.navigate("Profile")}
        >
          <Ionicons
            name="person-circle-outline"
            size={32}
            color={theme.colors.primary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Books"
              value={stats?.total_books?.toString() || "0"}
              icon="book"
              color={theme.colors.primary}
            />
            <StatCard
              title="Total Orders"
              value={stats?.total_orders?.toString() || "0"}
              icon="receipt"
              color={theme.colors.secondary}
            />
            <StatCard
              title="Revenue"
              value={`₹${stats?.total_revenue?.toFixed(2) || "0.00"}`}
              icon="cash"
              color={theme.colors.accent}
            />
            <StatCard
              title="Pending Orders"
              value={stats?.pending_orders?.toString() || "0"}
              icon="hourglass"
              color={theme.colors.error}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsContainer}>
            <ActionButton
              title="Add New Book"
              subtitle="List a new book for sale"
              icon="add-circle"
              onPress={() => navigation.navigate("AddBook")}
              color={theme.colors.accent}
            />
            <ActionButton
              title="My Books"
              subtitle="View and manage your books"
              icon="library"
              onPress={() => navigation.navigate("Books")}
              color={theme.colors.primary}
            />
            <ActionButton
              title="Orders"
              subtitle="View and manage orders"
              icon="list"
              onPress={() => navigation.navigate("Orders")}
              color={theme.colors.secondary}
            />
            <ActionButton
              title="Analytics"
              subtitle="View detailed analytics"
              icon="analytics"
              onPress={() =>
                Alert.alert(
                  "Coming Soon",
                  "Analytics feature will be available soon!"
                )
              }
              color={theme.colors.error}
            />
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Need Help?</Text>
          <View style={styles.helpContainer}>
            <View style={styles.helpCard}>
              <Ionicons
                name="help-circle"
                size={32}
                color={theme.colors.primary}
              />
              <Text style={styles.helpTitle}>Getting Started</Text>
              <Text style={styles.helpText}>
                Learn how to add books and manage your store effectively.
              </Text>
            </View>
            <View style={styles.helpCard}>
              <Ionicons
                name="chatbubble"
                size={32}
                color={theme.colors.secondary}
              />
              <Text style={styles.helpTitle}>Support</Text>
              <Text style={styles.helpText}>
                Contact our support team for any questions or issues.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: typography.sizes.h2,
    fontFamily: typography.fonts.heading,
    color: theme.colors.primary,
  },
  headerSubtitle: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
  },
  profileButton: {
    padding: theme.spacing.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.h3,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: "48%",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    borderLeftWidth: 4,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    marginRight: theme.spacing.sm,
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: typography.sizes.h3,
    fontFamily: typography.fonts.heading,
    color: theme.colors.textPrimary,
  },
  statTitle: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
  },
  actionsContainer: {
    gap: theme.spacing.sm,
  },
  actionButton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing.md,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
  },
  actionSubtitle: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
  },
  helpContainer: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  helpCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    alignItems: "center",
  },
  helpTitle: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  helpText: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    textAlign: "center",
  },
});

export default SellerDashboardScreen;
