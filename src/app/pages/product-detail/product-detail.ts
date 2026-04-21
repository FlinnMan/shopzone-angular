import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: false,
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
})
export class ProductDetail implements OnInit {
  product!: Product;
  quantity = 1;
  successMessage = '';
  detailsExpanded = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.productService.getProductById(id).subscribe({
      next: (product) => {
        this.product = product;
        this.cd.detectChanges();
      },
      error: (err) => console.log('error loading product', err),
    });
  }

  toggleDetails() {
    this.detailsExpanded = !this.detailsExpanded;
  }
 
  getShortDetails(details: string): string {
    const words = details.split(' ');
    return words.slice(0, 12).join(' ');
  }
  
  addToCart() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    const user = this.authService.getCurrentUser();
    if (!user) return;

    this.cartService.addToCart({
      userId: user.id,
      productId: this.product.id,
      quantity: this.quantity,
      name: this.product.name,
      price: this.product.price,
    }).subscribe({
      next: () => {
        this.successMessage = 'Item added to cart successfully!';
        this.cd.detectChanges();
        setTimeout(() => {
          this.successMessage = '';
          this.cd.detectChanges();
        }, 3000);
      },
      error: (err) => console.log('error adding to cart', err),
    });
  }
}