import { AfterViewInit, Component, NgZone, Inject, PLATFORM_ID, Renderer2 } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { JoincommunityComponent } from '../joincommunity/joincommunity.component';
import { TaxsavingcalcpopupComponent } from '../taxsavingcalcpopup/taxsavingcalcpopup.component';
import { ProcessComponent } from '../process/process.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  host: { ngSkipHydration: 'true' },
  imports: [RouterLink, RouterLinkActive, FormsModule, CommonModule,ProcessComponent]
})
export class HomeComponent implements AfterViewInit {

  constructor(
    private dialog: MatDialog,
    private router: Router,
    private ngZone: NgZone,
    private renderer: Renderer2,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  initializeSlick() {
    if (isPlatformBrowser(this.platformId)) {
      const $ = (window as any).$;
      if (typeof $ !== 'function') return;

      const whenReady = (callback: () => void) => {
        if (document.readyState === 'complete') {
          requestAnimationFrame(callback);
        } else {
          this.renderer.listen('window', 'load', callback, { once: true });
        }
      };

      if ($(".courses-slider").length && !$(".courses-slider").hasClass("slick-initialized")) {
        whenReady(() => {
          $(".courses-slider").slick({
            slidesToShow: 3,
            slideToScroll: 1,
            arrows: false,
            dots: true,
            infinite: true,
            autoplay: true,
            autoplaySpeed: 3000,
            responsive: [
              { breakpoint: 1799, settings: { slidesToShow: 2 } },
              { breakpoint: 992, settings: { slidesToShow: 1 } }
            ]
          });
        });
      }

      if ($(".team-slider").length && !$(".team-slider").hasClass("slick-initialized")) {
        whenReady(() => {
          $(".team-slider").slick({
            slidesToShow: 3,
            slideToScroll: 1,
            arrows: false,
            dots: true,
            infinite: true,
            cssEase: "linear",
            autoplay: false,
            autoplaySpeed: 3000,
            variableWidth: true,
            variableHeight: true,
            responsive: [
              {
                breakpoint: 1599,
                settings: {
                  slidesToShow: 3,
                },
              },
              {
                breakpoint: 1399,
                settings: {
                  slidesToShow: 2,
                },
              },
              {
                breakpoint: 1199,
                settings: {
                  slidesToShow: 3,
                },
              },
              {
                breakpoint: 900,
                settings: {
                  slidesToShow: 2,
                },
              },
              {
                breakpoint: 767,
                settings: {
                  slidesToShow: 2,
                },
              },
              {
                breakpoint: 575,
                settings: {
                  slidesToShow: 1,
                },
              },
            ],
          });
        });
      }

      if ($(".testimonials_slider").length && !$(".testimonials_slider").hasClass("slick-initialized")) {
        whenReady(() => {
          $(".testimonials_slider").slick({
            slidesToShow: 1,
            slideToScroll: 1,
            arrows: false,
            dots: true,
            infinite: true,
            cssEase: "linear",
            autoplay: false,
            autoplaySpeed: 3000,
            responsive: [
              {
                breakpoint: 575,
                settings: { slidesToShow: 1 }
              }
            ]
          });
        });
      }

      if ($(".testimonials_slider_2").length && !$(".testimonials_slider_2").hasClass("slick-initialized")) {
        whenReady(() => {
          $(".testimonials_slider_2").slick({
            slidesToShow: 2,
            slideToScroll: 1,
            arrows: false,
            dots: true,
            infinite: true,
            cssEase: "linear",
            autoplay: false,
            autoplaySpeed: 3000,
            centerMode: true,
            centerPadding: "15%",
            variableWidth: true,
            responsive: [
              {
                breakpoint: 452,
                settings: {
                  slidesToShow: 1,
                  centerMode: true,
                  centerPadding: "0%",
                  variableWidth: true
                }
              }
            ]
          });
        });
      }
    }
  }

  ngAfterViewInit(): void {
    this.initializeSlick();
  }

  elapsedSeconds = 0;
  private clockInterval?: ReturnType<typeof setInterval>;
  private clockStartedAt = 0;

  formatTime(value: number): string {
    return String(value).padStart(2, '0');
  }

  get clockValues(): string[] {
    return [
      this.formatTime(Math.floor(this.elapsedSeconds / 86400)),
      this.formatTime(Math.floor(this.elapsedSeconds / 3600) % 24),
      this.formatTime(Math.floor(this.elapsedSeconds / 60) % 60),
      this.formatTime(this.elapsedSeconds % 60)
    ];
  }

  dialValue(offset: number): string {
    return this.formatTime((this.elapsedSeconds + offset + 60) % 60);
  }

  textBlocks = [
    { title: 'Loan Eligibility Checker', text: 'Find Out if You’re Loan-Ready in a Few Clicks!' },
    { title: 'EMI Calculator', text: 'No more guessing, No more stress,    Plan your finances and stay on track' },
    { title: 'Required Loan Amount', text: 'Enter your tuition fees, living expenses, and other costs, and there you go!' },
    { title: 'Tax Saving Calculator', text: 'Your education loan could help you save on taxes!' },
    // { title: 'Block 5', text: 'This is block 5' }
  ];

  activeIndex = 0;

  intervalId: any;
  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.clockStartedAt = Date.now();
    this.ngZone.runOutsideAngular(() => {
      this.clockInterval = setInterval(() => {
        this.ngZone.run(() => {
          this.elapsedSeconds = Math.floor((Date.now() - this.clockStartedAt) / 1000);
        });
      }, 1000);
      this.intervalId = setInterval(() => {
        this.ngZone.run(() => {
          this.activeIndex = (this.activeIndex + 1) % this.textBlocks.length;
        });
      }, 2000); // Switch text every 2 seconds
    });
  }
  ngOnDestroy(): void {
    clearInterval(this.clockInterval);
    if (this.intervalId) {
      clearInterval(this.intervalId); // Clean up the interval
    }
    if (isPlatformBrowser(this.platformId)) {
      const $ = (window as any).$;
      if (typeof $ === 'function') {
        for (const selector of ['.courses-slider', '.team-slider', '.testimonials_slider', '.testimonials_slider_2']) {
          const slider = $(selector);
          if (slider.hasClass('slick-initialized')) {
            slider.slick('unslick');
          }
        }
      }
    }
  }

  goToTools(index: number): void {
    if (index === 0) {
      this.router.navigate(['/loan-journey']);
    } else if (index === 1) {
      this.router.navigate(['/emicalc']);
    }
    else if (index === 2) {
      this.router.navigate(['/loanamountcalc']);
    }
    else if (index === 3) {
      this.router.navigate(['/taxcalc']);
    }
  }
}