import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  documentId,
} from "firebase/firestore";
import { db } from "../../../shared/config/firebase";

export function useDashboardData(user, userRole, activeTab, filterTeacherId) {
  const [loading, setLoading] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [keys, setKeys] = useState([]);
  const [courses, setCourses] = useState([]);
  const [levels, setLevels] = useState([]);
  const [groups, setGroups] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [studentHistory, setStudentHistory] = useState([]);

  const loadStudentHistory = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "sessions"),
        where("player_uids", "array-contains", user.uid),
        orderBy("created_at", "desc"),
        limit(10),
      );
      const snapshot = await getDocs(q);
      const history = snapshot.docs.map((doc) => {
        const data = doc.data();
        const myData = data.players ? data.players[user.uid] : null;
        let myRank = "-";
        if (data.players) {
          const playersList = Object.values(data.players);
          playersList.sort((a, b) => {
            if (a.finished_at && b.finished_at)
              return new Date(a.finished_at) - new Date(b.finished_at);
            if (a.finished_at) return -1;
            if (b.finished_at) return 1;
            return b.progress - a.progress;
          });
          myRank =
            playersList.findIndex((p) => p.nickname === myData?.nickname) + 1;
        }
        return {
          id: doc.id,
          quiz_title: data.quiz_title,
          date: data.created_at,
          my_rank: myRank,
          total_players: data.players ? Object.keys(data.players).length : 0,
          my_data: myData,
          mode: data.mode || "RHYTHM",
        };
      });
      setStudentHistory(history);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const loadQuizzes = async () => {
    setLoading(true);
    try {
      let q;
      const quizzesRef = collection(db, "quizzes");
      if (userRole === "SUPER_ADMIN") {
        if (filterTeacherId) {
          q = query(quizzesRef, where("teacher_id", "==", filterTeacherId));
          const snapshot = await getDocs(q);
          const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          data.sort(
            (a, b) =>
              (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0),
          );
          setQuizzes(data);
        } else {
          q = query(quizzesRef, orderBy("created_at", "desc"));
          const snapshot = await getDocs(q);
          const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setQuizzes(data);
        }
      } else if (userRole === "STUDENT") {
        const sessionsQuery = query(
          collection(db, "sessions"),
          where("player_uids", "array-contains", user.uid),
        );
        const sessionsSnap = await getDocs(sessionsQuery);
        const playedQuizIds = [
          ...new Set(
            sessionsSnap.docs.map((doc) => doc.data().quiz_id).filter(Boolean),
          ),
        ];

        if (playedQuizIds.length > 0) {
          const chunks = [];
          for (let i = 0; i < playedQuizIds.length; i += 30) {
            chunks.push(playedQuizIds.slice(i, i + 30));
          }
          let allQuizzes = [];
          for (const chunk of chunks) {
            const chunkQuery = query(
              quizzesRef,
              where(documentId(), "in", chunk),
            );
            const chunkSnap = await getDocs(chunkQuery);
            const chunkData = chunkSnap.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            allQuizzes = [...allQuizzes, ...chunkData];
          }
          allQuizzes.sort(
            (a, b) =>
              (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0),
          );
          setQuizzes(allQuizzes);
        } else {
          setQuizzes([]);
        }
      } else {
        q = query(quizzesRef, where("teacher_id", "==", user.uid));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        data.sort(
          (a, b) => (b.created_at?.seconds || 0) - (a.created_at?.seconds || 0),
        );
        setQuizzes(data);
      }
    } catch (error) {
      console.error("Error quizzes:", error);
    }
    setLoading(false);
  };

  const loadSessions = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "sessions"),
        orderBy("created_at", "desc"),
      );
      const snapshot = await getDocs(q);
      let data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      data = data.filter(
        (s) =>
          s.status === "FINISHED" ||
          s.status === "RACING" ||
          s.status === "LOBBY",
      );
      if (userRole === "SUPER_ADMIN") {
        if (filterTeacherId) {
          data = data.filter((s) => s.host_id === filterTeacherId);
        }
      } else {
        data = data.filter((s) => s.host_id === user.uid);
      }
      setSessions(data.slice(0, 10));
    } catch (error) {
      console.error("Error sessions:", error);
    }
    setLoading(false);
  };

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("role", "==", "TEACHER"));
      const snapshot = await getDocs(q);
      setTeachers(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const loadGroups = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "groups"),
        where("teacher_id", "==", user.uid),
        orderBy("created_at", "desc"),
      );
      const snapshot = await getDocs(q);
      setGroups(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error groups:", error);
    }
    setLoading(false);
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "users"), orderBy("created_at", "desc"));
      const snapshot = await getDocs(q);
      setUsersList(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error users:", error);
    }
    setLoading(false);
  };

  const loadKeys = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "access_keys"),
        orderBy("created_at", "desc"),
      );
      const snapshot = await getDocs(q);
      const keysData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const usersSnap = await getDocs(collection(db, "users"));
      const usersMap = {};
      usersSnap.forEach((doc) => {
        usersMap[doc.id] = doc.data().email;
      });

      const keysWithEmails = keysData.map((k) => ({
        ...k,
        used_email: k.used_by_uid ? usersMap[k.used_by_uid] : null,
      }));

      setKeys(keysWithEmails);
    } catch (error) {
      console.error("Error keys:", error);
    }
    setLoading(false);
  };

  const loadErrorLogs = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "error_logs"),
        orderBy("timestamp", "desc"),
      );
      const snapshot = await getDocs(q);
      setErrorLogs(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error logs:", error);
    }
    setLoading(false);
  };

  const loadSimpleCollection = async (collName, setFn) => {
    setLoading(true);
    try {
      const q = query(collection(db, collName), orderBy("name"));
      const snapshot = await getDocs(q);
      setFn(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    if (userRole === "STUDENT") {
      if (activeTab === "RPG") loadStudentHistory();
      if (activeTab === "PRACTICE") loadQuizzes();
    } else {
      if (activeTab === "EXAMS") {
        loadQuizzes();
        loadSimpleCollection("courses", setCourses);
        loadSimpleCollection("levels", setLevels);
        if (userRole === "TEACHER") loadGroups();
      }
      if (activeTab === "GROUPS" && userRole === "TEACHER") loadGroups();
      if (activeTab === "RANKINGS") loadSessions();
      if (activeTab === "TEACHERS" && userRole === "SUPER_ADMIN")
        loadTeachers();
      if (activeTab === "USERS" && userRole === "SUPER_ADMIN") loadUsers();
      if (activeTab === "KEYS" && userRole === "SUPER_ADMIN") loadKeys();
      if (activeTab === "ERRORS" && userRole === "SUPER_ADMIN") loadErrorLogs();
      if (activeTab === "COURSES" && userRole === "SUPER_ADMIN")
        loadSimpleCollection("courses", setCourses);
      if (activeTab === "LEVELS" && userRole === "SUPER_ADMIN")
        loadSimpleCollection("levels", setLevels);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filterTeacherId, userRole, user]);

  return {
    loading,
    setLoading,
    quizzes,
    setQuizzes,
    sessions,
    setSessions,
    teachers,
    setTeachers,
    keys,
    setKeys,
    courses,
    setCourses,
    levels,
    setLevels,
    groups,
    setGroups,
    errorLogs,
    setErrorLogs,
    usersList,
    setUsersList,
    studentHistory,
    setStudentHistory,
    loadQuizzes,
    loadSessions,
    loadTeachers,
    loadGroups,
    loadUsers,
    loadKeys,
    loadErrorLogs,
    loadSimpleCollection,
  };
}
