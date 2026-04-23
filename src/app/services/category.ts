import { Injectable } from '@angular/core';
import { getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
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

export interface Category {
  id?: string;
  name: string;
  icon: string;
  color: string;
}

@Injectable({ providedIn: 'root' })
export class CategoryService {
  getCategories(): Observable<Category[]> {
    return new Observable(observer => {
      const unsub = onSnapshot(collection(db, 'categories'), snapshot => {
        const cats = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Category));
        observer.next(cats);
      });
      return () => unsub();
    });
  }

  addCategory(c: Omit<Category, 'id'>) {
    return addDoc(collection(db, 'categories'), c);
  }

  deleteCategory(id: string) {
    return deleteDoc(doc(db, 'categories', id));
  }
}