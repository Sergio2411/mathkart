/* global process */
import { initializeApp } from "firebase/app";
import { getFirestore, doc, deleteDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDmLreekeMfRlXsUiu3FLABYTMkWYL7d8Q",
  authDomain: "mathkart-19e4a.firebaseapp.com",
  projectId: "mathkart-19e4a",
  storageBucket: "mathkart-19e4a.firebasestorage.app",
  messagingSenderId: "248297710586",
  appId: "1:248297710586:web:b0fb99866941d96303fa43",
  measurementId: "G-SD1SKR9QXX",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const idsToDelete = ["5TAxLiW3bq24LuIYCaNR", "szaLklV7YZz6I9EJhGJF"];

const correctQuiz = {
  title: "Razonamiento Deductivo y Cifras Terminales",
  course: "RM",
  level: "Secundaria",
  teacher_id: "2Ec8RLZSSPfcBAWNaWKZ2sZvMcB2",
  teacher_name: "profesorciencias0001",
  active: true,
  questions: [
    {
      id: 1,
      text: "¿Cuáles son las 10 cifras que se utilizan en el sistema decimal según la presentación?",
      options: ["0, 1, 2, 3, 4, 5, 6, 7, 8, 9", "1, 2, 3, 4, 5, 6, 7, 8, 9, 10", "0, 2, 4, 6, 8, 1, 3, 5, 7", "0, 1, 2, 3, 4, 5, 6, 7, 8"],
      correctAnswer: 0
    },
    {
      id: 2,
      text: "¿En cuántos grupos se divide el conjunto de cifras para averiguar en qué dígito termina una operación?",
      options: ["2", "3", "4", "5"],
      correctAnswer: 1
    },
    {
      id: 3,
      text: "¿Qué cifras específicas conforman el Grupo 1?",
      options: ["0, 1, 2 y 3", "4 y 9", "0, 1, 5 y 6", "2, 3, 7 y 8"],
      correctAnswer: 2
    },
    {
      id: 4,
      text: "Si un número que termina en 5 se eleva a cualquier exponente entero positivo, ¿cuál será siempre su cifra final?",
      options: ["0", "1", "5", "Depende del exponente"],
      correctAnswer: 2
    },
    {
      id: 5,
      text: "¿De qué depende la cifra terminal en los números del Grupo 2 (cifras 4 y 9)?",
      options: ["De si la base es mayor a 10", "De si el exponente es par o impar", "De si el exponente es múltiplo de 4", "De si el número es positivo o negativo"],
      correctAnswer: 1
    },
    {
      id: 6,
      text: "Según la regla, ¿en qué cifra termina un número finalizado en 9 si se eleva a un exponente par?",
      options: ["9", "1", "0", "4"],
      correctAnswer: 1
    },
    {
      id: 7,
      text: "¿Cuáles son las cuatro cifras que pertenecen al Grupo 3?",
      options: ["2, 3, 7 y 8", "4, 5, 6 y 9", "0, 1, 5 y 6", "1, 3, 5 y 7"],
      correctAnswer: 0
    },
    {
      id: 8,
      text: "En este grupo, ¿a qué forma (o múltiplo) se deben llevar los exponentes para poder analizarlos de manera sencilla?",
      options: ["Múltiplo de 2", "Múltiplo de 3", "Múltiplo de 4", "Múltiplo de 5"],
      correctAnswer: 2
    },
    {
      id: 9,
      text: "Si un número que termina en 3 es elevado a un exponente que es múltiplo exacto de 4, ¿en qué cifra terminará el resultado?",
      options: ["3", "9", "7", "1"],
      correctAnswer: 3
    },
    {
      id: 10,
      text: "¿En qué cifra termina un número que finaliza en 8 cuando se eleva a un exponente que es múltiplo de 4 más 1?",
      options: ["8", "4", "2", "6"],
      correctAnswer: 0
    },
    {
      id: 11,
      text: "Ejemplo Pág 11 (Similar 1): ¿En qué cifra termina el resultado de $2^5$?",
      options: ["2", "4", "6", "8"],
      correctAnswer: 0
    },
    {
      id: 12,
      text: "Ejemplo Pág 11 (Similar 2): ¿En qué cifra termina el resultado de $12^{11}$?",
      options: ["2", "4", "6", "8"],
      correctAnswer: 3
    },
    {
      id: 13,
      text: "Ejemplo Pág 12 (Similar 1): ¿En qué cifra termina el resultado de $10^2 + 11^2 + 15^2$?",
      options: ["0", "1", "5", "6"],
      correctAnswer: 3
    },
    {
      id: 14,
      text: "Ejemplo Pág 12 (Similar 2): ¿En qué cifra termina el resultado de $14^2 + 19^3$?",
      options: ["3", "5", "7", "9"],
      correctAnswer: 1
    },
    {
      id: 15,
      text: "Ejemplo Pág 13 (Similar 1): Halle la última cifra de $2^5 + 3^5 + 7^5$.",
      options: ["1", "2", "3", "4"],
      correctAnswer: 1
    },
    {
      id: 16,
      text: "Ejemplo Pág 13 (Similar 2): Halle la última cifra de $12^4 + 13^4$.",
      options: ["5", "7", "9", "1"],
      correctAnswer: 1
    },
    {
      id: 17,
      text: "Ejemplo Pág 14 (Similar 1): Calcule la última cifra de $(14^2 + 15^2)^3$.",
      options: ["1", "3", "5", "7"],
      correctAnswer: 0
    },
    {
      id: 18,
      text: "Ejemplo Pág 14 (Similar 2): Calcule la última cifra de $(19^3 + 11^5)^4$.",
      options: ["0", "2", "4", "6"],
      correctAnswer: 0
    }
  ]
};

async function run() {
  for (const id of idsToDelete) {
    try {
      await deleteDoc(doc(db, "quizzes", id));
      console.log("Deleted old quiz: ", id);
    } catch (e) {
      console.error("Error deleting: ", e);
    }
  }

  try {
    correctQuiz.created_at = serverTimestamp();
    correctQuiz.updated_at = serverTimestamp();
    const docRef = await addDoc(collection(db, "quizzes"), correctQuiz);
    console.log("Uploaded correct unified quiz: ", docRef.id);
  } catch (e) {
    console.error("Error uploading: ", e);
  }
  process.exit(0);
}

run();
