import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './common/header/header.component';
import { FooterComponent } from './common/footer/footer.component';
import { HomeComponent } from './home/home.component';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-root',
  host: {
    '[class.connect-page]': 'isConnectPage'
  },
  imports: [RouterOutlet, HeaderComponent, FooterComponent,CommonModule ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'The Unifund';
   hideLayout = false;
   isConnectPage = false;
    constructor(private router: Router, @Inject(PLATFORM_ID) platformId: Object, @Inject(DOCUMENT) private document: Document) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.hideLayout = false;
        this.isConnectPage = event.urlAfterRedirects.includes('/connect');
        this.document.body.classList.toggle('connect-page', this.isConnectPage);
        if (isPlatformBrowser(platformId)) {
          window.setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }), 0);
        }
      }
    });
  }
}
