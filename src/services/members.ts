import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, getSecondaryAuth, isFirebaseConfigured } from '../lib/firebase';
import { demoStore } from '../lib/demoStore';
import { toAuthEmail } from '../lib/identity';
import type { UserProfile, UserRole, UserStatus } from '../types';

const USERS_COL = 'users';

export function subscribeMembers(
  onData: (items: UserProfile[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    return demoStore.subscribeUsers(onData);
  }
  const q = query(collection(db, USERS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: UserProfile[] = snap.docs.map((d) => ({
        uid: d.id,
        ...(d.data() as Omit<UserProfile, 'uid'>),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export interface CreateMemberPayload {
  displayName: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
}

export async function createMemberAccount(
  payload: CreateMemberPayload,
  adminUid: string
): Promise<string> {
  const authEmail = toAuthEmail(payload.email);

  if (!isFirebaseConfigured || !db) {
    return demoStore.createUser({
      displayName: payload.displayName.trim(),
      email: authEmail,
      password: payload.password,
      role: payload.role,
      status: payload.status,
      createdBy: adminUid,
    });
  }

  const secondaryAuth = getSecondaryAuth();
  const cred = await createUserWithEmailAndPassword(
    secondaryAuth,
    authEmail,
    payload.password
  );
  const newUid = cred.user.uid;

  await signOut(secondaryAuth);

  await setDoc(doc(db, USERS_COL, newUid), {
    uid: newUid,
    email: authEmail,
    displayName: payload.displayName.trim(),
    role: payload.role,
    status: payload.status,
    createdBy: adminUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return newUid;
}

export async function updateMemberProfile(
  uid: string,
  updates: Partial<Pick<UserProfile, 'displayName' | 'role' | 'status'>>
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    demoStore.updateUser(uid, updates);
    return;
  }
  await updateDoc(doc(db, USERS_COL, uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleMemberStatus(uid: string, currentStatus: UserStatus): Promise<void> {
  const nextStatus: UserStatus = currentStatus === 'active' ? 'inactive' : 'active';
  await updateMemberProfile(uid, { status: nextStatus });
}

export async function sendMemberPasswordReset(email: string): Promise<void> {
  if (!isFirebaseConfigured || !auth) {
    return;
  }
  await sendPasswordResetEmail(auth, email.trim());
}

export async function deleteMemberProfile(uid: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    demoStore.deleteUser(uid);
    return;
  }
  await deleteDoc(doc(db, USERS_COL, uid));
}
