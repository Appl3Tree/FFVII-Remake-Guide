import '@fontsource/chakra-petch/600.css';
import '@fontsource/chakra-petch/700.css';
import '@fontsource/exo-2/400.css';
import '@fontsource/exo-2/500.css';
import '@fontsource/exo-2/600.css';
import '@fontsource/exo-2/700.css';
import '@fontsource/share-tech-mono/400.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GuideProgressProvider } from './hooks/useGuideProgress';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GuideProgressProvider>
      <App />
    </GuideProgressProvider>
  </StrictMode>,
);
