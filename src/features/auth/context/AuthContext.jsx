/* eslint-disable react-refresh/only-export-components */
import { safeUpdateDoc } from "../../../shared/utils/firebaseUtils";
import { createContext, useContext, useState, useEffect } from "react";
import {
  signInWithPopup,
  signInAnonymously,
  GoogleAuthProvider,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs,
  addDoc,
} from "firebase/firestore";
import { db, auth } from "../../../shared/config/firebase";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const localUser = localStorage.getItem("mathkart_logged_user");
    if (localUser) {
      try {
        return JSON.parse(localUser);
      } catch {
        return null;
      }
    }
    return null;
  });
  const [userRole, setUserRole] = useState(() => {
    const localUser = localStorage.getItem("mathkart_logged_user");
    if (localUser) {
      try {
        return JSON.parse(localUser).role;
      } catch {
        return null;
      }
    }
    return null;
  });
  const [loading] = useState(false);

  const ensureAnonymousAuth = async () => {
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }
    return auth.currentUser;
  };

  useEffect(() => {
    ensureAnonymousAuth().catch(() => {});
  }, []);

  const persistUserSession = (rawUser) => {
    const { password: _pw, ...safeUser } = rawUser;
    setUser(safeUser);
    setUserRole(safeUser.role);
    localStorage.setItem("mathkart_logged_user", JSON.stringify(safeUser));
    return safeUser;
  };

  const loginWithDb = async (name, password) => {
    await ensureAnonymousAuth();
    const usersRef = collection(db, "users");
    // Buscar por contraseña y filtrar por nombre (case-insensitive)
    const q = query(usersRef, where("password", "==", password));
    const querySnapshot = await getDocs(q);

    const nameUpper = name.toUpperCase().trim();
    const match = querySnapshot.docs.find(
      (doc) =>
        (doc.data().displayName || "").toUpperCase().trim() === nameUpper,
    );

    if (!match) {
      throw new Error("Credenciales incorrectas.");
    }
    const userData = { uid: match.id, ...match.data() };
    if (userData.banned) {
      throw new Error("Esta cuenta ha sido bloqueada por un administrador.");
    }
    return persistUserSession(userData);
  };

  const registerWithDb = async (name, password, initialRole = "STUDENT") => {
    await ensureAnonymousAuth();
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("displayName", "==", name));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      throw new Error("El nombre de usuario ya está registrado.");
    }

    const newUserData = {
      displayName: name,
      password,
      role: initialRole,
      banned: false,
      created_at: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, "users"), newUserData);

    const userData = { uid: docRef.id, ...newUserData, created_at: new Date() };
    return persistUserSession(userData);
  };

  const loginGoogleAdmin = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(auth, provider);
    const googleUser = result.user;

    const userRef = doc(db, "users", googleUser.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const userData = userSnap.data();
      if (userData.role === "SUPER_ADMIN") {
        return persistUserSession({ uid: googleUser.uid, ...userData });
      } else {
        await signOut(auth);
        throw new Error(
          "Solo los administradores pueden iniciar sesión con Google desde esta opción.",
        );
      }
    } else {
      await signOut(auth);
      throw new Error(
        "Usuario no encontrado. Debes vincular tu cuenta primero.",
      );
    }
  };

  // Login con Google para docentes/profesores
  const loginGoogleTeacher = async (accessKey) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);

    // Obtener el documento de la clave para saber quién la activó
    const keyRef = doc(db, "access_keys", accessKey);
    const keySnap = await getDoc(keyRef);
    if (!keySnap.exists()) {
      await signOut(auth);
      throw new Error("Clave no encontrada.");
    }
    const keyData = keySnap.data();

    let userData = null;

    // Estrategia 1: buscar por used_by_uid (siempre se guarda al activar la clave)
    if (keyData.used_by_uid) {
      const userRef = doc(db, "users", keyData.used_by_uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        userData = { uid: userSnap.id, ...userSnap.data() };
      }
    }

    // Estrategia 2: buscar por related_key en la colección users
    if (!userData) {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("related_key", "==", accessKey));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const docSnap = snap.docs[0];
        userData = { uid: docSnap.id, ...docSnap.data() };
      }
    }

    if (!userData) {
      await signOut(auth);
      throw new Error("No se encontró una cuenta asociada a esta clave.");
    }

    if (userData.banned) {
      await signOut(auth);
      throw new Error("Esta cuenta ha sido bloqueada por un administrador.");
    }

    return persistUserSession(userData);
  };

  // Registro con Google para docentes nuevos (clave sin usar)
  const registerGoogleTeacher = async (accessKey) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(auth, provider);
    const googleUser = result.user;

    // Verificar clave
    const keyRef = doc(db, "access_keys", accessKey);
    const keySnap = await getDoc(keyRef);
    if (!keySnap.exists()) {
      await signOut(auth);
      throw new Error("Clave no encontrada.");
    }
    const keyData = keySnap.data();
    if (keyData.status === "USED") {
      await signOut(auth);
      throw new Error(
        "Esta clave ya fue activada. Usa la opción de inicio de sesión.",
      );
    }

    // Marcar clave como usada
    await safeUpdateDoc(keyRef, {
      status: "USED",
      used_by_uid: googleUser.uid,
      used_at: serverTimestamp(),
    });

    // Crear usuario docente vinculado a Google
    const newTeacherData = {
      uid: googleUser.uid,
      displayName: googleUser.displayName || "Docente",
      email: googleUser.email,
      photoURL: googleUser.photoURL,
      role: keyData.type || "TEACHER",
      related_key: accessKey,
      created_at: serverTimestamp(),
      banned: false,
    };

    await setDoc(doc(db, "users", googleUser.uid), newTeacherData);

    const fullUser = { ...newTeacherData, created_at: new Date() };
    return persistUserSession(fullUser);
  };

  const linkGoogleAdmin = async (accessKey) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(auth, provider);
    const googleUser = result.user;

    // Verificar la clave
    const keyRef = doc(db, "access_keys", accessKey);
    const keySnap = await getDoc(keyRef);

    if (!keySnap.exists()) throw new Error("Clave no válida.");
    const keyData = keySnap.data();
    if (keyData.status === "USED")
      throw new Error("Esta clave ya ha sido utilizada.");
    if (keyData.type !== "SUPER_ADMIN")
      throw new Error("Esta clave no es de administrador.");

    // Marcar clave como usada
    await safeUpdateDoc(keyRef, {
      status: "USED",
      used_by_uid: googleUser.uid,
      used_at: serverTimestamp(),
    });

    // Crear/Actualizar usuario como SUPER_ADMIN
    const newAdminData = {
      uid: googleUser.uid,
      displayName: googleUser.displayName || "Admin",
      email: googleUser.email,
      photoURL: googleUser.photoURL,
      role: "SUPER_ADMIN",
      related_key: accessKey,
      created_at: serverTimestamp(),
      banned: false,
    };

    await setDoc(doc(db, "users", googleUser.uid), newAdminData);

    const fullUser = { ...newAdminData, created_at: new Date() };
    return persistUserSession(fullUser);
  };

  const logout = async () => {
    localStorage.removeItem("mathkart_logged_user");
    await signOut(auth);
    setUser(null);
    setUserRole(null);
  };

  const checkKeyAvailability = async (accessKey) => {
    const keyRef = doc(db, "access_keys", accessKey);
    const keySnap = await getDoc(keyRef);
    if (!keySnap.exists())
      throw new Error("Clave no encontrada. Verifica el código.");
    return keySnap.data();
  };

  // Inicia sesión con clave de acceso + contraseña (para docentes con cuenta existente)
  const loginWithKeyAndPassword = async (accessKey, password) => {
    await ensureAnonymousAuth();
    const keyRef = doc(db, "access_keys", accessKey);
    const keySnap = await getDoc(keyRef);
    if (!keySnap.exists()) throw new Error("Clave no encontrada.");
    const keyData = keySnap.data();
    if (keyData.status !== "USED")
      throw new Error("Esta clave no tiene una cuenta asociada aún.");

    // Buscar el usuario por related_key
    const usersRef = collection(db, "users");
    const q = query(
      usersRef,
      where("related_key", "==", accessKey),
      where("password", "==", password),
    );
    const snap = await getDocs(q);
    if (snap.empty)
      throw new Error("Contraseña incorrecta o clave sin cuenta vinculada.");

    const docSnap = snap.docs[0];
    const userData = { uid: docSnap.id, ...docSnap.data() };
    if (userData.banned)
      throw new Error("Esta cuenta ha sido bloqueada por un administrador.");

    return persistUserSession(userData);
  };

  const registerWithKey = async (accessKey) => {
    if (!user) throw new Error("Error de sesión. Intenta loguearte de nuevo.");

    const keyRef = doc(db, "access_keys", accessKey);
    const keySnap = await getDoc(keyRef);
    const keyData = keySnap.data();

    if (keyData.status === "USED") {
      if (keyData.used_by_uid === user.uid) {
        const userRef = doc(db, "users", user.uid);
        await safeUpdateDoc(userRef, { role: keyData.type });
        setUserRole(keyData.type);

        const updatedUser = { ...user, role: keyData.type };
        setUser(updatedUser);
        localStorage.setItem(
          "mathkart_logged_user",
          JSON.stringify(updatedUser),
        );
        return true;
      } else {
        throw new Error("Esta clave ya fue activada por otro usuario.");
      }
    }

    await safeUpdateDoc(keyRef, {
      status: "USED",
      used_by_uid: user.uid,
      used_at: serverTimestamp(),
    });

    const userRef = doc(db, "users", user.uid);
    await safeUpdateDoc(userRef, {
      role: keyData.type,
      related_key: accessKey,
    });

    setUserRole(keyData.type);

    const updatedUser = { ...user, role: keyData.type, related_key: accessKey };
    setUser(updatedUser);
    localStorage.setItem("mathkart_logged_user", JSON.stringify(updatedUser));
    return true;
  };

  const updateUserLocally = (updates) => {
    if (!user) return;
    persistUserSession({ ...user, ...updates });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        loading,
        loginWithDb,
        registerWithDb,
        loginGoogleAdmin,
        loginGoogleTeacher,
        registerGoogleTeacher,
        linkGoogleAdmin,
        logout,
        registerWithKey,
        checkKeyAvailability,
        loginWithKeyAndPassword,
        updateUserLocally,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
