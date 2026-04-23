import { Injectable } from '@angular/core';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { getApps, initializeApp } from 'firebase/app';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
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
const auth = getAuth(app);
const db = getFirestore(app);

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);

  currentUser$ = new Observable(observer => {
    return onAuthStateChanged(auth, user => observer.next(user));
  });

  async register(email: string, password: string, name: string) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, 'users', cred.user.uid), { name, email, budgetGoal: 0, createdAt: new Date() });
    this.router.navigate(['/dashboard']);
  }

  async login(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
    this.router.navigate(['/dashboard']);
  }

  async logout() {
    await signOut(auth);
    this.router.navigate(['/login']);
  }
}