import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { NgFor, NgIf, AsyncPipe } from '@angular/common';
import { CategoryService, Category } from '../../services/category';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [ReactiveFormsModule, MatInputModule, MatButtonModule, MatCardModule, MatIconModule, NgFor, NgIf, AsyncPipe],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class CategoriesComponent {
  private catService = inject(CategoryService);
  private fb = inject(FormBuilder);

  categories$ = this.catService.getCategories();

  form = this.fb.group({
    name: ['', Validators.required],
    icon: ['⭐'],
    color: ['#4caf50']
  });

  async onSubmit() {
    if (this.form.invalid) return;
    await this.catService.addCategory(this.form.value as any);
    this.form.reset({ name: '', icon: '⭐', color: '#4caf50' });
  }

  delete(id: string) {
    this.catService.deleteCategory(id);
  }
}