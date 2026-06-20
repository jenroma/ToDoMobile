import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

function formatDate(d) {
  if (!d) return null;
  const dt = new Date(d + "T00:00:00");
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(t) {
  if (!t) return null;
  const [h, m] = t.split(":");
  const hr = parseInt(h, 10);
  return `${hr % 12 || 12}:${m} ${hr < 12 ? "AM" : "PM"}`;
}

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const hasDate = task.date || task.time;
  return (
    <View style={[styles.card, task.done && styles.cardDone]}>
      <TouchableOpacity
        style={[styles.checkbox, task.done && styles.checkboxDone]}
        onPress={() => onToggle(task._id, task.done)}
        activeOpacity={0.8}
      >
        {task.done && <Text style={styles.checkMark}>v</Text>}
      </TouchableOpacity>
      <View style={styles.body}>
        <Text
          style={[styles.titleText, task.done && styles.titleDone]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        {!!task.note && (
          <Text
            style={[styles.note, task.done && styles.noteDone]}
            numberOfLines={2}
          >
            {task.note}
          </Text>
        )}
        {hasDate && (
          <View style={styles.metaRow}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>
                {task.date ? formatDate(task.date) : ""}
                {task.date && task.time ? " - " : ""}
                {task.time ? formatTime(task.time) : ""}
              </Text>
            </View>
            {task.done && (
              <View style={styles.doneChip}>
                <Text style={styles.doneChipText}>Done</Text>
              </View>
            )}
          </View>
        )}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => onEdit(task)}>
          <Text style={styles.iconText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.iconBtn, styles.iconBtnDel]}
          onPress={() => onDelete(task._id)}
        >
          <Text style={styles.iconTextDel}>Del</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#f0c4d4",
    elevation: 3,
  },
  cardDone: { opacity: 0.65, backgroundColor: "#fffafc" },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#f4b8cb",
    backgroundColor: "#fff5f8",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
    marginRight: 12,
  },
  checkboxDone: { backgroundColor: "#d4688a", borderColor: "#d4688a" },
  checkMark: { color: "#ffffff", fontSize: 13, fontWeight: "700" },
  body: { flex: 1 },
  titleText: { fontSize: 15, fontWeight: "600", color: "#5a2d3e" },
  titleDone: { textDecorationLine: "line-through", color: "#b07088" },
  note: { fontSize: 12, color: "#b07088", marginTop: 2, fontStyle: "italic" },
  noteDone: { textDecorationLine: "line-through" },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },
  chip: {
    backgroundColor: "#fce4ec",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipText: { fontSize: 11, fontWeight: "600", color: "#d4688a" },
  doneChip: {
    backgroundColor: "#e8f8f0",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  doneChipText: { fontSize: 11, fontWeight: "700", color: "#2d7a55" },
  actions: { gap: 6, marginLeft: 8 },
  iconBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#f0c4d4",
    backgroundColor: "#fff5f8",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnDel: { borderColor: "#f4b8cb", backgroundColor: "#ffeef2" },
  iconText: { fontSize: 11, fontWeight: "700", color: "#8b4a60" },
  iconTextDel: { fontSize: 11, fontWeight: "700", color: "#d4688a" },
});
