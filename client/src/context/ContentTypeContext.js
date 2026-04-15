import { createContext, useContext, useState, useCallback } from 'react';

const ContentTypeContext = createContext(null);

export const ContentTypeProvider = ({ children }) => {
  const [contentType, setContentType] = useState('movie');

  const changeContentType = useCallback((type) => {
    setContentType(type);
  }, []);

  return (
    <ContentTypeContext.Provider value={{ contentType, changeContentType }}>
      {children}
    </ContentTypeContext.Provider>
  );
};

export const useContentType = () => useContext(ContentTypeContext);
