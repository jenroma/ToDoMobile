import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import AddEditModal from "../../components/AddEditModal";
import TaskCard from "../../components/TaskCard";
import { createTask, deleteTask, getTasks, updateTask } from "../services/api";

export default function HomeScreen({ route, navigation }) {
  const { userId } = route.params;
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchTasks = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const data = await getTasks(userId);
        setTasks(data);
      } catch (e) {
        Alert.alert("Error", e.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [userId],
  );

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleToggle = async (id, currentDone) => {
    try {
      const updated = await updateTask(id, { done: !currentDone });
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  const handleEdit = (task) => {
    setEditTarget(task);
    setModalOpen(true);
  };

  const handleDelete = (id) => {
    Alert.alert("Delete Task", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTask(id);
            setTasks((prev) => prev.filter((t) => t._id !== id));
          } catch (e) {
            Alert.alert("Error", e.message);
          }
        },
      },
    ]);
  };

  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (editTarget) {
        const updated = await updateTask(editTarget._id, form);
        setTasks((prev) =>
          prev.map((t) => (t._id === editTarget._id ? updated : t)),
        );
      } else {
        const created = await createTask({ ...form, userId });
        setTasks((prev) => [created, ...prev]);
      }
      setModalOpen(false);
      setEditTarget(null);
    } catch (e) {
      Alert.alert("Error", e.message);
    } finally {
      setSaving(false);
    }
  };

  const pending = tasks.filter((t) => !t.done);
  const completed = tasks.filter((t) => t.done);

  const listData = [
    ...(pending.length
      ? [{ type: "sectionHeader", label: "Pending", count: pending.length }]
      : []),
    ...pending.map((t) => ({ type: "task", task: t })),
    ...(completed.length
      ? [{ type: "sectionHeader", label: "Completed", count: completed.length }]
      : []),
    ...completed.map((t) => ({ type: "task", task: t })),
    ...(tasks.length === 0 ? [{ type: "empty" }] : []),
  ];

  const renderItem = ({ item }) => {
    if (item.type === "sectionHeader") {
      return (
        <View style={styles.sectionRow}>
          <Text style={styles.sectionLabel}>{item.label}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.count}</Text>
          </View>
        </View>
      );
    }
    if (item.type === "task") {
      return (
        <TaskCard
          task={item.task}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      );
    }
    if (item.type === "empty") {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No tasks yet — tap + to add your first one!
          </Text>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={styles.safe}>
      <View style={styles.topbar}>
        <View>
          <Text style={styles.greeting}>Hello, gorgeous!</Text>
          <Text style={styles.userName}>{userId}</Text>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => navigation.replace("Login")}
        >
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.statsRow}>
        <View style={styles.statChip}>
          <Text style={styles.statText}>{tasks.length} tasks</Text>
        </View>
        <View style={styles.statChip}>
          <Text style={styles.statText}>{pending.length} pending</Text>
        </View>
        <View style={styles.statChip}>
          <Text style={styles.statText}>{completed.length} done</Text>
        </View>
      </View>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#d4688a" />
        </View>
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item, idx) =>
            item.type === "task" ? item.task._id : `${item.type}-${idx}`
          }
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchTasks(true);
              }}
              tintColor="#d4688a"
            />
          }
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setEditTarget(null);
          setModalOpen(true);
        }}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
      <AddEditModal
        visible={modalOpen}
        task={editTarget}
        onClose={() => {
          setModalOpen(false);
          setEditTarget(null);
        }}
        onSave={handleSave}
        loading={saving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fdf0f5" },
  topbar: {
    backgroundColor: "#d4688a",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 40 : 12,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
    fontWeight: "600",
  },
  userName: { color: "#ffffff", fontSize: 22, fontWeight: "700", marginTop: 2 },
  logoutBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  logoutText: { color: "#ffffff", fontSize: 12, fontWeight: "700" },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#d4688a",
  },
  statChip: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statText: { color: "#ffffff", fontSize: 11, fontWeight: "600" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, paddingBottom: 100 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8b4a60",
    textTransform: "uppercase",
  },
  badge: {
    backgroundColor: "#fce4ec",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#d4688a" },
  emptyState: { alignItems: "center", paddingTop: 60 },
  emptyText: {
    fontSize: 14,
    color: "#b07088",
    fontStyle: "italic",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    bottom: 28,
    right: 22,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#d4688a",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
  },
  fabIcon: {
    color: "#ffffff",
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "300",
  },
});
