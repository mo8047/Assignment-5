import { Injectable } from '@angular/core';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, query, where, onSnapshot } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getApps, initializeApp } from 'firebase/app';
import { Observable } from 'rxjs';

const firebaseConfig = {
  apiKey: "AIzaSyAmgQ7Bh415L2gZkSzjKoJpURhRe7fYkBw",
  authDomain: "expense-tracker-4e163.firebaseapp.com",
  projectId: "expense-tracker-4e163",
  storageBucket: "expense-tracker-4e163.firebasestorage.app",
  messagingSenderId: "4167994193",
  appId: "1:4167994193:web:14c171d562f7880e49e170"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export interface Transaction {
  id?: string;
  amount: number;
  category: string;
  date: string;
  notes: string;
  type: 'income' | 'expense';
  userId: string;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {

  getTransactions(): Observable<Transaction[]> {
    return new Observable(observer => {
      const uid = auth.currentUser?.uid;
      const ref = collection(db, 'transactions');
      const q = query(ref, where('userId', '==', uid));
      const unsub = onSnapshot(q, snapshot => {
        const txs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Transaction));
        observer.next(txs);
      });
      return () => unsub();
    });
  }

  addTransaction(t: Omit<Transaction, 'id'>) {
    return addDoc(collection(db, 'transactions'), t);
  }

  updateTransaction(id: string, t: Partial<Transaction>) {
    return updateDoc(doc(db, 'transactions', id), t);
  }

  deleteTransaction(id: string) {
    return deleteDoc(doc(db, 'transactions', id));
  }
}