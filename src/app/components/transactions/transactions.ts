import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { AsyncPipe, NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { TransactionService, Transaction } from '../../services/transaction';
import { getAuth } from 'firebase/auth';
import { getApps, initializeApp } from 'firebase/app';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [ReactiveFormsModule, MatInputModule, MatButtonModule, MatCardModule,
    MatSelectModule, MatIconModule, MatTableModule, AsyncPipe, NgFor, NgIf, CurrencyPipe],
  templateUrl: './transactions.html',
  styleUrl: './transactions.css'
})
export class TransactionsComponent {
  private txService = inject(TransactionService);
  private auth = getAuth();
  private fb = inject(FormBuilder);

  transactions$ = this.txService.getTransactions();
  displayedColumns = ['date', 'category', 'type', 'amount', 'notes', 'actions'];
  editingId = signal<string | null>(null);
  categories = ['Food', 'Rent', 'Travel', 'Entertainment', 'Health', 'Shopping', 'Other'];

  form = this.fb.group({
    amount: [0, Validators.required],
    category: ['Food', Validators.required],
    date: [new Date().toISOString().split('T')[0], Validators.required],
    notes: [''],
    type: ['expense', Validators.required]
  });

  async onSubmit() {
    if (this.form.invalid) return;
    const uid = this.auth.currentUser?.uid!;
    if (this.editingId()) {
      await this.txService.updateTransaction(this.editingId()!, { ...this.form.value as any });
      this.editingId.set(null);
    } else {
      await this.txService.addTransaction({ ...this.form.value as any, userId: uid });
    }
    this.form.reset({ amount: 0, category: 'Food', date: new Date().toISOString().split('T')[0], notes: '', type: 'expense' });
  }

  edit(t: Transaction) {
    this.editingId.set(t.id!);
    this.form.setValue({ amount: t.amount, category: t.category, date: t.date, notes: t.notes, type: t.type });
  }

  delete(id: string) {
    this.txService.deleteTransaction(id);
  }
} 