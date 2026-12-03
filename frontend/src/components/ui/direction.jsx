// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { createContext, useContext } from 'react';
const DirectionContext=createContext('ltr');
export function DirectionProvider({dir='ltr',children}) { return <DirectionContext.Provider value={dir}>{children}</DirectionContext.Provider>; }
export function useDirection() { return useContext(DirectionContext); }
