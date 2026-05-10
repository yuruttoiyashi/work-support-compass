import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export type WorkSupportCollection = "employees" | "interviews" | "plans";

const getUserCollection = (
  uid: string,
  collectionName: WorkSupportCollection
) => {
  return collection(db, "users", uid, collectionName);
};

export const subscribeToCollection = <T,>(
  uid: string,
  collectionName: WorkSupportCollection,
  onData: (items: T[]) => void,
  onError?: (error: Error) => void
) => {
  const ref = getUserCollection(uid, collectionName);

  return onSnapshot(
    ref,
    (snapshot) => {
      const items = snapshot.docs.map((docItem) => docItem.data() as T);
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
};

export const saveDocument = async <T extends { id: string }>(
  uid: string,
  collectionName: WorkSupportCollection,
  item: T
) => {
  const ref = doc(db, "users", uid, collectionName, item.id);
  await setDoc(ref, item);
};

export const replaceCollection = async <T extends { id: string }>(
  uid: string,
  collectionName: WorkSupportCollection,
  items: T[]
) => {
  const ref = getUserCollection(uid, collectionName);
  const snapshot = await getDocs(ref);
  const batch = writeBatch(db);

  snapshot.docs.forEach((docItem) => {
    batch.delete(docItem.ref);
  });

  items.forEach((item) => {
    const itemRef = doc(db, "users", uid, collectionName, item.id);
    batch.set(itemRef, item);
  });

  await batch.commit();
};