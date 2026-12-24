import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './common/header/header.component';
import { FooterComponent } from './common/footer/footer.component';
import { HomeComponent } from './home/home.component';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent,CommonModule ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'The Unifund';
   hideLayout = false;
    constructor(private router: Router, @Inject(PLATFORM_ID) platformId: Object) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.hideLayout = event.urlAfterRedirects.includes('connect');
        if (isPlatformBrowser(platformId)) {
          window.setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }), 0);
        }
      }
    });
  }
}
