import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { CartItem } from '../models/cart-item.model';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private baseurl = 'http://localhost:3000/cart';
  cartCount$ = new BehaviorSubject<number>(0);

  constructor(private http: HttpClient) {}

  getCartItems(userId: number): Observable<CartItem[]> {
    return this.http.get<CartItem[]>(`${this.baseurl}?userId=${userId}`).pipe(
      tap((items) => this.cartCount$.next(items.length))
    );
  }

  addToCart(item: Omit<CartItem, 'id'>): Observable<CartItem> {
    return this.http.post<CartItem>(this.baseurl, item).pipe(
      tap(() => this.cartCount$.next(this.cartCount$.value + 1))
    );
  }

  updateQuantity(id: number, quantity: number): Observable<CartItem> {
    return this.http.patch<CartItem>(`${this.baseurl}/${id}`, { quantity });
  }

  removeFromCart(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseurl}/${id}`).pipe(
      tap(() => this.cartCount$.next(this.cartCount$.value - 1))
    );
  }

  clearCart(userId: number): Observable<CartItem[]> {
    return this.getCartItems(userId).pipe(
      tap((items) => {
        items.forEach((item) =>
          this.http.delete(`${this.baseurl}/${item.id}`).subscribe()
        );
        this.cartCount$.next(0);
      })
    );
  }
}