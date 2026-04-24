import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App.jsx';
import './app/App.css'; // Opcional aqui se já importou no App.jsx

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);