import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { LoanJourneyComponent } from './loan-journey/loan-journey.component';
import { Step1Component } from './loan-journey/step1/step1.component';
import { Step2Component } from './loan-journey/step2/step2.component';
import { Step3Component } from './loan-journey/step3/step3.component';
import { Step4Component } from './loan-journey/step4/step4.component';
import { Step5Component } from './loan-journey/step5/step5.component';
import { Step6Component } from './loan-journey/step6/step6.component';
import { Step7Component } from './loan-journey/step7/step7.component';
import { Step8Component } from './loan-journey/step8/step8.component';
import { Step9Component } from './loan-journey/step9/step9.component';
import { AboutUsComponent } from './about-us/about-us.component';
import { ContactUsComponent} from './contact-us/contact-us.component';
import {CommunityComponent} from './community/community.component';
import { TermsComponent} from './terms/terms.component';
import {PolicyComponent} from './policy/policy.component';
import {FaqComponent} from './faq/faq.component';
import {ProcessComponent} from './process/process.component';
import {BlogsComponent} from './blogs/blogs.component';
import {TaxsavingcalcpopupComponent} from './taxsavingcalcpopup/taxsavingcalcpopup.component';
import { EmicalcpopupComponent } from './emicalcpopup/emicalcpopup.component';
import{ LoanamountcalcpopupComponent} from './loanamountcalcpopup/loanamountcalcpopup.component';
import { Blogdetails1Component } from './blogDetails/blogdetails-1/blogdetails-1.component';
import { Blogdetails2Component } from './blogDetails/blogdetails-2/blogdetails-2.component';
import { Blogdetails3Component } from './blogDetails/blogdetails-3/blogdetails-3.component';
import { Blogdetails4Component } from './blogDetails/blogdetails-4/blogdetails-4.component';
import { Blogdetails5Component } from './blogDetails/blogdetails-5/blogdetails-5.component';
import { Blogdetails6Component } from './blogDetails/blogdetails-6/blogdetails-6.component';
import { ConnectWithUsComponent } from './connect-with-us/connect-with-us.component';
import { PortalComponent } from './portal/portal.component';

export const routes: Routes = [
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    //{ path: '', component: HomeComponent },
    { path: 'home', component: HomeComponent },
    {path: 'loan-journey', component: LoanJourneyComponent},
    {path: 'step1', component: Step1Component},
    {path: 'step2', component: Step2Component},
    {path: 'step3', component: Step3Component},
    {path: 'step4', component: Step4Component},
    {path: 'step5', component: Step5Component},
    {path: 'step6', component: Step6Component},
    {path: 'step7', component: Step7Component},
    {path: 'step8', component: Step8Component},
    {path: 'step9', component: Step9Component},
    {path: 'track', component: PortalComponent, data: { kind: 'lead' }},
    {path: 'staff', component: PortalComponent, data: { kind: 'staff' }},
    {path:'about-us', component:AboutUsComponent},
    {path:'contact-us', component:ContactUsComponent},
    {path:'community', component:CommunityComponent},
    {path:'faq', component:FaqComponent},
    {path:'process', component:ProcessComponent},
    {path:'blogs', component:BlogsComponent},
    {path:'taxcalc', component:TaxsavingcalcpopupComponent},
    {path:'emicalc', component:EmicalcpopupComponent},
    {path:'blogdetails1', component:Blogdetails1Component},
    {path:'blogdetails2', component:Blogdetails2Component},
    {path:'blogdetails3', component:Blogdetails3Component},
    {path:'blogdetails4', component:Blogdetails4Component},
    {path:'blogdetails5', component:Blogdetails5Component},
    {path:'blogdetails6', component:Blogdetails6Component},
    {path:'loanamountcalc', component:LoanamountcalcpopupComponent},
    {path:'terms', component:TermsComponent},
    {path:'policy', component:PolicyComponent},
    {path:'connect', component:ConnectWithUsComponent}
];
