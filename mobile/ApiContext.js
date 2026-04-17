import React from 'react';

const ApiContext = React.createContext({
  apiBase: 'http://192.168.56.1:8001',
  setApiBase: () => {},
});

export default ApiContext;
