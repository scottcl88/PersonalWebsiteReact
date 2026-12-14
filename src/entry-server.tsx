import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './app/App';

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  );
}

export {
  INDEXED_ROUTES,
  buildPageSchema,
  getCanonicalUrl,
  getFullTitle,
  getImageUrl,
  getPageMetadata,
  getRobots,
} from './app/seo';
