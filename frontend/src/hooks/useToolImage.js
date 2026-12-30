import { useContext } from 'react';
import { ToolImageContext } from '../contexts/toolImageContext';

export function useToolImage() {
  const context = useContext(ToolImageContext);
  if (!context) throw new Error('useToolImage must be used within ToolImageProvider.');
  return context;
}
