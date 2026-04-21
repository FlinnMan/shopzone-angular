import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs/operators';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const userId = localStorage.getItem('userId');

  const cloned = userId
    ? req.clone({ setHeaders: { Authorization: `Bearer ${userId}` } })
    : req;

  return next(cloned).pipe(
    tap((event: any) => {
      if (event.body && Array.isArray(event.body) && event.body.length > 0) {
        const url = req.url;
        if (url.includes('/users') && req.method === 'GET') {
          const user = event.body[0];
          if (user && req.urlWithParams.includes('password')) {
            localStorage.setItem('userId', String(user.id));
            localStorage.setItem('currentUser', JSON.stringify(user));
          }
        }
      }
    })
  );
};
