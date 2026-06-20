import { useEffect, useState } from "react";
import {
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function nowTimeStr() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function AddEditModal({
  visible,
  task,
  onClose,
  onSave,
  loading,
}) {
  const isEdit = !!task;
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayStr());
  const [time, setTime] = useState(nowTimeStr());

  useEffect(() => {
    if (visible) {
      if (task) {
        setTitle(task.title || "");
        setNote(task.note || "");
        setDate(task.date || todayStr());
        setTime(task.time || nowTimeStr());
      } else {
        setTitle("");
        setNote("");
        setDate(todayStr());
        setTime(nowTimeStr());
      }
    }
  }, [visible, task]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), note, date, time });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.kavWrap}
          >
            <View style={styles.sheet}>
              <View style={styles.handle} />
              <Text style={styles.sheetTitle}>
                {isEdit ? "Edit Task" : "New Task"}
              </Text>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.label}>Task title</Text>
                <TextInput
                  style={styles.input}
                  placeholder="What do you need to do?"
                  placeholderTextColor="#b07088"
                  value={title}
                  onChangeText={setTitle}
                />
                <Text style={styles.label}>Note (optional)</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  placeholder="Add a little note..."
                  placeholderTextColor="#b07088"
                  value={note}
                  onChangeText={setNote}
                  multiline
                  textAlignVertical="top"
                />
                <View style={styles.row}>
                  <View style={styles.half}>
                    <Text style={styles.label}>Date</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor="#b07088"
                      value={date}
                      onChangeText={setDate}
                    />
                  </View>
                  <View style={styles.half}>
                    <Text style={styles.label}>Time</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="HH:MM"
                      placeholderTextColor="#b07088"
                      value={time}
                      onChangeText={setTime}
                    />
                  </View>
                </View>
                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.btnCancel} onPress={onClose}>
                    <Text style={styles.btnCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.btnSave,
                      (!title.trim() || loading) && styles.btnDisabled,
                    ]}
                    onPress={handleSave}
                    disabled={!title.trim() || loading}
                  >
                    <Text style={styles.btnSaveText}>
                      {loading
                        ? "Saving..."
                        : isEdit
                          ? "Save Changes"
                          : "Add Task"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(90,45,62,0.35)",
    justifyContent: "flex-end",
  },
  kavWrap: { justifyContent: "flex-end" },
  sheet: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    maxHeight: "90%",
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#f4b8cb",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 18,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#5a2d3e",
    marginBottom: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: "#8b4a60",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 5,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#fff5f8",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#f0c4d4",
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: "#5a2d3e",
  },
  textarea: { height: 80, paddingTop: 11 },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  btnRow: { flexDirection: "row", gap: 12, marginTop: 24 },
  btnCancel: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: "#fff5f8",
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#f0c4d4",
  },
  btnCancelText: { fontSize: 14, fontWeight: "700", color: "#8b4a60" },
  btnSave: {
    flex: 2,
    paddingVertical: 14,
    backgroundColor: "#d4688a",
    borderRadius: 14,
    alignItems: "center",
    elevation: 4,
  },
  btnDisabled: { opacity: 0.45 },
  btnSaveText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
});
