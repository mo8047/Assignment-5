import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { inject } from '@angular/core';import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { TransactionService } from '../../services/transaction';
import { getApps, initializeApp } from 'firebase/app';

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

interface Budget {
  id?: string;
  category: string;
  limit: number;
}

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [ReactiveFormsModule, MatInputModule, MatButtonModule, MatCardModule, MatSelectModule, NgFor, NgIf, CurrencyPipe],
  templateUrl: './budget.html',
  styleUrl: './budget.css'
})
export class BudgetComponent {
  private txService = inject(TransactionService);
  private fb = inject(FormBuilder);

  budgets = signal<Budget[]>([]);
  spendingMap = signal<{ [key: string]: number }>({});
  categories = ['Food', 'Rent', 'Travel', 'Entertainment', 'Health', 'Shopping', 'Other'];

  form = this.fb.group({
    category: ['Food', Validators.required],
    limit: [0, Validators.required]
  });

  constructor() {
    onSnapshot(collection(db, 'budgets'), snapshot => {
      this.budgets.set(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Budget)));
    });

    this.txService.getTransactions().subscribe(txs => {
      const map: { [key: string]: number } = {};
      txs.filter((t: any) => t.type === 'expense').forEach((t: any) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
      this.spendingMap.set(map);
    });
  }

  async onSubmit() {
    if (this.form.invalid) return;
    await addDoc(collection(db, 'budgets'), this.form.value);
    this.form.reset({ category: 'Food', limit: 0 });
  }

  delete(id: string) {
    deleteDoc(doc(db, 'budgets', id));
  }

  getPercent(category: string, limit: number) {
    const spent = this.spendingMap()[category] || 0;
    return Math.min(Math.round((spent / limit) * 100), 100);
  }
}