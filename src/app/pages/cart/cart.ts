import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  cartItems: CartItem[] = [];
  userId!: number;
  orderSuccess = false;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private orderService: OrderService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.userId = user.id;
      this.loadCart();
    }
  }

  loadCart() {
    this.cartService.getCartItems(this.userId).subscribe({
      next: (items) => {
        this.cartItems = items;
        this.cd.detectChanges();
      },
      error: (err) => console.log('error loading cart', err),
    });
  }

  updateQuantity(item: CartItem) {
    if (item.quantity < 1) {
      item.quantity = 1;
      return;
    }
    this.cartService.updateQuantity(item.id, item.quantity).subscribe({
      error: (err) => console.log('error updating quantity', err),
    });
  }

  removeItem(id: number) {
    this.cartService.removeFromCart(id).subscribe({
      next: () => {
        this.cartItems = this.cartItems.filter((item) => item.id !== id);
        this.cd.detectChanges();
      },
      error: (err) => console.log('error removing item', err),
    });
  }

  getTotal(): number {
    return this.cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity, 0
    );
  }

  placeOrder() {
    const order = {
      userId: this.userId,
      total: this.getTotal(),
      status: 'pending' as const,
      date: new Date().toLocaleDateString('en-GB'),
      items: this.cartItems.map((item) => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
    };

    this.orderService.placeOrder(order).subscribe({
      next: () => {
        this.cartItems.forEach((item) =>
          this.cartService.removeFromCart(item.id).subscribe()
        );
        this.cartItems = [];
        this.orderSuccess = true;
        this.cartService.cartCount$.next(0);
        this.cd.detectChanges();
      },
      error: (err) => console.log('error placing order', err),
    });
  }
}