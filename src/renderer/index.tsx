// Fix for 'global is not defined' error
(window as any).global = window;

import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { store } from './store';
import './styles/global.css';

console.log('Renderer process starting...');
const container = document.getElementById('root');
console.log('Root container found:', !!container);
const root = createRoot(container!);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);