import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Platform, Modal, ScrollView,
} from 'react-native';
import { getTasks } from '../services/api';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}
function formatDate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
}

export default function CalendarScreen({ route }) {
  const { userId } = route.params;
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [tasks, setTasks] = useState([]);
  const [markedDays, setMarkedDays] = useState({});
  const [selectedDay, setSelectedDay] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await getTasks(userId);
      setTasks(data);
      const marks = {};
      data.forEach(task => {
        if (task.date) {
          if (!marks[task.date]) marks[task.date] = { total: 0, done: 0 };
          marks[task.date].total++;
          if (task.done) marks[task.date].done++;
        }
      });
      setMarkedDays(marks);
    } catch (e) {
      console.log(e);
    }
  }, [userId]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const getTasksForDay = (day) => {
    const dateStr = formatDate(currentYear, currentMonth, day);
    return tasks.filter(t => t.date === dateStr);
  };

  const handleDayPress = (day) => {
    if (!day) return;
    setSelectedDay(day);
    setModalVisible(true);
  };

  const renderCell = (day, idx) => {
    if (!day) return <View key={`empty-${idx}`} style={styles.cell} />;
    const dateStr = formatDate(currentYear, currentMonth, day);
    const mark = markedDays[dateStr];
    const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
    const allDone = mark && mark.done === mark.total;
    const hasTasks = mark && mark.total > 0;

    return (
      <TouchableOpacity
        key={dateStr}
        style={[styles.cell, isToday && styles.todayCell]}
        onPress={() => handleDayPress(day)}
        activeOpacity={0.7}
      >
        <Text style={[styles.dayNum, isToday && styles.todayNum]}>{day}</Text>
        {hasTasks && (
          <View style={styles.indicatorRow}>
            {allDone
              ? <Text style={styles.checkMark}>v</Text>
              : <View style={styles.dot} />
            }
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const selectedTasks = selectedDay ? getTasksForDay(selectedDay) : [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calendar</Text>
        <Text style={styles.headerSub}>your schedule at a glance</Text>
      </View>

      <View style={styles.calendarCard}>
        <View style={styles.monthRow}>
          <TouchableOpacity style={styles.arrowBtn} onPress={prevMonth}>
            <Text style={styles.arrowText}>{'<'}</Text>
          </TouchableOpacity>
          <Text style={styles.monthTitle}>
            {MONTHS[currentMonth]} {currentYear}
          </Text>
          <TouchableOpacity style={styles.arrowBtn} onPress={nextMonth}>
            <Text style={styles.arrowText}>{'>'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.dayLabels}>
          {DAYS.map(d => (
            <Text key={d} style={styles.dayLabel}>{d}</Text>
          ))}
        </View>

        <View style={styles.grid}>
          {cells.map((day, idx) => renderCell(day, idx))}
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={styles.dot} />
            <Text style={styles.legendText}>Has tasks</Text>
          </View>
          <View style={styles.legendItem}>
            <Text style={styles.checkMark}>v</Text>
            <Text style={styles.legendText}>All done</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.todaySample} />
            <Text style={styles.legendText}>Today</Text>
          </View>
        </View>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {MONTHS[currentMonth]} {selectedDay}, {currentYear}
            </Text>
            {selectedTasks.length === 0 ? (
              <Text style={styles.noTaskText}>No tasks for this day</Text>
            ) : (
              <ScrollView>
                {selectedTasks.map(task => (
                  <View key={task._id} style={[styles.taskItem, task.done && styles.taskItemDone]}>
                    <View style={[styles.taskCheck, task.done && styles.taskCheckDone]}>
                      {task.done && <Text style={styles.taskCheckText}>v</Text>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.taskTitle, task.done && styles.taskTitleDone]}>
                        {task.title}
                      </Text>
                      {!!task.note && <Text style={styles.taskNote}>{task.note}</Text>}
                      {!!task.time && <Text style={styles.taskTime}>{task.time}</Text>}
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdf0f5' },
  header: {
    backgroundColor: '#d4688a',
    paddingTop: Platform.OS === 'android' ? 40 : 12,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontStyle: 'italic', marginTop: 2 },
  calendarCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f0c4d4',
    elevation: 3,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  arrowBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#fce4ec',
    alignItems: 'center', justifyContent: 'center',
  },
  arrowText: { color: '#d4688a', fontSize: 16, fontWeight: '700' },
  monthTitle: { fontSize: 16, fontWeight: '700', color: '#5a2d3e' },
  dayLabels: { flexDirection: 'row', marginBottom: 8 },
  dayLabel: {
    flex: 1, textAlign: 'center',
    fontSize: 11, fontWeight: '700',
    color: '#b07088', textTransform: 'uppercase',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: '14.28%', aspectRatio: 1,
    alignItems: 'center', justifyContent: 'center',
    padding: 2,
  },
  todayCell: { backgroundColor: '#fce4ec', borderRadius: 10 },
  dayNum: { fontSize: 13, color: '#5a2d3e', fontWeight: '500' },
  todayNum: { color: '#d4688a', fontWeight: '700' },
  indicatorRow: { marginTop: 2, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#d4688a' },
  checkMark: { color: '#2d7a55', fontSize: 12, fontWeight: '700' },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0c4d4',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendText: { fontSize: 11, color: '#b07088' },
  todaySample: { width: 14, height: 14, borderRadius: 4, backgroundColor: '#fce4ec' },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(90,45,62,0.35)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 36,
    maxHeight: '70%',
  },
  modalHandle: {
    width: 40, height: 4, backgroundColor: '#f4b8cb',
    borderRadius: 2, alignSelf: 'center', marginBottom: 18,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#5a2d3e', marginBottom: 16 },
  noTaskText: { color: '#b07088', fontStyle: 'italic', textAlign: 'center', paddingVertical: 20 },
  taskItem: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#fff5f8', borderRadius: 12,
    padding: 12, marginBottom: 8, gap: 10,
    borderWidth: 1, borderColor: '#f0c4d4',
  },
  taskItemDone: { opacity: 0.65 },
  taskCheck: {
    width: 22, height: 22, borderRadius: 7,
    borderWidth: 2, borderColor: '#f4b8cb',
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
  },
  taskCheckDone: { backgroundColor: '#d4688a', borderColor: '#d4688a' },
  taskCheckText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  taskTitle: { fontSize: 14, fontWeight: '600', color: '#5a2d3e' },
  taskTitleDone: { textDecorationLine: 'line-through', color: '#b07088' },
  taskNote: { fontSize: 12, color: '#b07088', fontStyle: 'italic', marginTop: 2 },
  taskTime: { fontSize: 11, color: '#d4688a', marginTop: 2, fontWeight: '600' },
  closeBtn: {
    marginTop: 16, paddingVertical: 14,
    backgroundColor: '#d4688a', borderRadius: 14, alignItems: 'center',
  },
  closeBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});