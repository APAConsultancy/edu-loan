import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'loan-journey', renderMode: RenderMode.Server },
  { path: 'step1', renderMode: RenderMode.Server },
  { path: 'step2', renderMode: RenderMode.Server },
  { path: 'step3', renderMode: RenderMode.Server },
  { path: 'step4', renderMode: RenderMode.Server },
  { path: 'step5', renderMode: RenderMode.Server },
  { path: 'step6', renderMode: RenderMode.Server },
  { path: 'step7', renderMode: RenderMode.Server },
  { path: 'step8', renderMode: RenderMode.Server },
  { path: 'step9', renderMode: RenderMode.Client },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
