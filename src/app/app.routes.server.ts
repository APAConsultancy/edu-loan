import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'loan-journey', renderMode: RenderMode.Client },
  { path: 'step1', renderMode: RenderMode.Client },
  { path: 'step2', renderMode: RenderMode.Client },
  { path: 'step3', renderMode: RenderMode.Client },
  { path: 'step4', renderMode: RenderMode.Client },
  { path: 'step5', renderMode: RenderMode.Client },
  { path: 'step6', renderMode: RenderMode.Client },
  { path: 'step7', renderMode: RenderMode.Client },
  { path: 'step8', renderMode: RenderMode.Client },
  { path: 'step9', renderMode: RenderMode.Client },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
