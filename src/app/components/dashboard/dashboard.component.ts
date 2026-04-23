import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { TransactionService, Transaction } from '../../services/transaction';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe, MatCardModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  private txService = inject(TransactionService);

  transactions = signal<Transaction[]>([]);
  totalIncome = signal(0);
  totalExpenses = signal(0);
  balance = signal(0);
  categoryTotals = signal<{ category: string, amount: number }[]>([]);

  ngOnInit() {
    this.txService.getTransactions().subscribe((txs: Transaction[]) => {
      this.transactions.set(txs);
      const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expenses = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      this.totalIncome.set(income);
      this.totalExpenses.set(expenses);
      this.balance.set(income - expenses);

      const catMap: { [key: string]: number } = {};
      txs.filter(t => t.type === 'expense').forEach(t => {
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
      });
      this.categoryTotals.set(Object.entries(catMap).map(([category, amount]) => ({ category, amount })));
    });
  }
}